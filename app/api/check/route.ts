import { NextResponse } from "next/server";
import { SlidingWindowRateLimiter } from "../../../lib/rate-limiter/core/limiter";
import { MemoryStorage } from "../../../lib/rate-limiter/storage/memory";
import { RedisStorage } from "../../../lib/rate-limiter/storage/redis";
import { SystemClock } from "../../../lib/rate-limiter/core/clock";
import { rateLimitKeyOf } from "../../../lib/rate-limiter/utils/brand";

// Initialize singleton rate limiters for both persistence modes
const memoryStorage = new MemoryStorage();
const systemClock = new SystemClock();
const localRateLimiter = new SlidingWindowRateLimiter(memoryStorage, systemClock);

// Redis fallback has failOpen enabled so local runs work without active Redis instances
const redisStorage = new RedisStorage();
const redisRateLimiter = new SlidingWindowRateLimiter(redisStorage, systemClock, { failOpen: true });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, limit, windowMs, cost = 1, engine = "memory" } = body;

    // 1. Basic Schema Validation
    if (!identifier || typeof identifier !== "string") {
      return NextResponse.json({ error: "Missing or invalid identifier" }, { status: 400 });
    }
    if (typeof limit !== "number" || limit <= 0) {
      return NextResponse.json({ error: "Limit must be a positive number" }, { status: 400 });
    }
    if (typeof windowMs !== "number" || windowMs <= 0) {
      return NextResponse.json({ error: "windowMs must be a positive number" }, { status: 400 });
    }
    if (typeof cost !== "number" || !Number.isInteger(cost) || cost < 1) {
      return NextResponse.json({ error: "cost must be a positive integer" }, { status: 400 });
    }

    // 2. Resolve target limiter engine
    const limiter = engine === "redis" ? redisRateLimiter : localRateLimiter;
    const now = Date.now();

    // 3. Perform Rate Limit Evaluation
    const decision = await limiter.limit(
      {
        identifier,
        timestamp: now,
        cost,
      },
      {
        limit,
        windowMs,
      }
    );

    // 4. Set standard HTTP RFC headers
    const headers = new Headers({
      "X-RateLimit-Limit": limit.toString(),
      "X-RateLimit-Remaining": decision.remaining.toString(),
      "X-RateLimit-Reset": Math.ceil(decision.resetMs / 1000).toString(),
    });

    if (!decision.allowed) {
      // Retry-After specifies the delay in integer seconds (standard HTTP behavior)
      const retryAfterSeconds = Math.ceil(decision.retryAfterMs / 1000);
      headers.set("Retry-After", retryAfterSeconds.toString());

      return NextResponse.json(
        {
          allowed: false,
          remaining: decision.remaining,
          resetMs: decision.resetMs,
          retryAfterMs: decision.retryAfterMs,
          timestamp: now,
        },
        {
          status: 429,
          headers,
        }
      );
    }

    return NextResponse.json(
      {
        allowed: true,
        remaining: decision.remaining,
        resetMs: decision.resetMs,
        retryAfterMs: 0,
        timestamp: now,
      },
      {
        status: 200,
        headers,
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { identifier, engine = "memory" } = body;

    if (!identifier || typeof identifier !== "string") {
      return NextResponse.json({ error: "Missing or invalid identifier" }, { status: 400 });
    }

    const key = rateLimitKeyOf(`rate-limit:${identifier}`);
    const storage = engine === "redis" ? redisStorage : memoryStorage;
    await storage.reset(key);

    return NextResponse.json({ reset: true, identifier, engine }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
