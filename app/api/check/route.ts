import { NextResponse } from "next/server";
import { SlidingWindowRateLimiter } from "../../../lib/rate-limiter/core/limiter";
import { MemoryStorage } from "../../../lib/rate-limiter/storage/memory";
import { RedisStorage } from "../../../lib/rate-limiter/storage/redis";
import { SystemClock } from "../../../lib/rate-limiter/core/clock";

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

    // 2. Resolve target limiter engine
    const limiter = engine === "redis" ? redisRateLimiter : localRateLimiter;

    // 3. Perform Rate Limit Evaluation
    const decision = await limiter.limit(

      {
        identifier,
        timestamp: Date.now(),
        cost,
      },
      {
        limit,
        windowMs,
      }
    );

    // 3. Set standard HTTP RFC headers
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
      },
      {
        status: 200,
        headers,
      }
    );

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
