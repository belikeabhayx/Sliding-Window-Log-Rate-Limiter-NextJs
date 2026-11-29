import { NextResponse } from "next/server";
import { SlidingWindowRateLimiter } from "../../../lib/rate-limiter/core/limiter";
import { MemoryStorage } from "../../../lib/rate-limiter/storage/memory";
import { RedisStorage } from "../../../lib/rate-limiter/storage/redis";
import { SystemClock } from "../../../lib/rate-limiter/core/clock";
import {
  durationMsOf,
  rateLimitKeyOf,
  timestampMsOf,
} from "../../../lib/rate-limiter/utils/brand";

// Initialize singleton rate limiters for both persistence modes
const memoryStorage = new MemoryStorage();
const systemClock = new SystemClock();
const localRateLimiter = new SlidingWindowRateLimiter(memoryStorage, systemClock);

// Lazily initialize Redis so no TCP connection is opened unless Redis mode is requested
let redisStorageInstance: RedisStorage | null = null;
let redisRateLimiterInstance: SlidingWindowRateLimiter | null = null;

function getRedisInstances() {
  if (!redisStorageInstance || !redisRateLimiterInstance) {
    redisStorageInstance = new RedisStorage();
    redisRateLimiterInstance = new SlidingWindowRateLimiter(
      redisStorageInstance,
      systemClock,
      { failOpen: true }
    );
  }
  return {
    redisStorage: redisStorageInstance,
    redisRateLimiter: redisRateLimiterInstance,
  };
}

const MAX_LIMIT = 10000;
const MAX_COST = 1000;

async function parseJsonBody(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { identifier, limit, windowMs, cost = 1, engine = "memory" } = body;

    // 1. Basic Schema Validation
    if (!identifier || typeof identifier !== "string") {
      return NextResponse.json({ error: "Missing or invalid identifier" }, { status: 400 });
    }
    if (typeof limit !== "number" || !Number.isFinite(limit) || limit <= 0 || limit > MAX_LIMIT) {
      return NextResponse.json(
        { error: `Limit must be a finite number between 1 and ${MAX_LIMIT}` },
        { status: 400 }
      );
    }
    if (typeof windowMs !== "number" || !Number.isFinite(windowMs) || windowMs <= 0) {
      return NextResponse.json({ error: "windowMs must be a positive finite number" }, { status: 400 });
    }
    if (typeof cost !== "number" || !Number.isInteger(cost) || cost < 1 || cost > MAX_COST) {
      return NextResponse.json(
        { error: `cost must be an integer between 1 and ${MAX_COST}` },
        { status: 400 }
      );
    }
    if (engine !== "memory" && engine !== "redis") {
      return NextResponse.json({ error: "engine must be 'memory' or 'redis'" }, { status: 400 });
    }

    // 2. Resolve target limiter engine
    const limiter =
      engine === "redis" ? getRedisInstances().redisRateLimiter : localRateLimiter;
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
    const body = await parseJsonBody(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { identifier, engine = "memory" } = body;

    if (!identifier || typeof identifier !== "string") {
      return NextResponse.json({ error: "Missing or invalid identifier" }, { status: 400 });
    }
    if (engine !== "memory" && engine !== "redis") {
      return NextResponse.json({ error: "engine must be 'memory' or 'redis'" }, { status: 400 });
    }

    const key = rateLimitKeyOf(`rate-limit:${identifier}`);
    const storage =
      engine === "redis" ? getRedisInstances().redisStorage : memoryStorage;
    const resetResult = await storage.reset(key);

    if (!resetResult.ok) {
      return NextResponse.json({ error: resetResult.error.message }, { status: 503 });
    }

    return NextResponse.json({ reset: true, identifier, engine }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const identifier = searchParams.get("identifier");
    const windowMsRaw = searchParams.get("windowMs");
    const engine = searchParams.get("engine") ?? "memory";

    if (!identifier) {
      return NextResponse.json(
        { error: "Missing or invalid identifier" },
        { status: 400 }
      );
    }

    const windowMs = Number(windowMsRaw);
    if (!windowMsRaw || !Number.isFinite(windowMs) || windowMs <= 0) {
      return NextResponse.json(
        { error: "windowMs must be a positive finite number" },
        { status: 400 }
      );
    }

    if (engine !== "memory" && engine !== "redis") {
      return NextResponse.json(
        { error: "engine must be 'memory' or 'redis'" },
        { status: 400 }
      );
    }

    const now = Date.now();
    const boundary = now - windowMs;
    const key = rateLimitKeyOf(`rate-limit:${identifier}`);

    let remainingMsList: number[] = [];

    if (engine === "redis") {
      const res = await getRedisInstances().redisStorage.getActiveTimestamps(
        key,
        timestampMsOf(now),
        durationMsOf(windowMs)
      );
      if (res.ok) {
        remainingMsList = res.value
          .filter((t) => t > boundary)
          .map((t) => Math.max(0, t + windowMs - now));
      }
    } else {
      const log = memoryStorage.getLog(key);
      if (log) {
        remainingMsList = log.timestamps
          .filter((t) => t > boundary)
          .map((t) => Math.max(0, t + windowMs - now));
      }
    }

    return NextResponse.json(
      {
        entries: remainingMsList,
        count: remainingMsList.length,
        timestamp: now,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
