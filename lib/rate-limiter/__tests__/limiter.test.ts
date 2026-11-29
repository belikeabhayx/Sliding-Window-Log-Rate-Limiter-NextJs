import { describe, it, expect } from "vitest";
import { SlidingWindowRateLimiter } from "../core/limiter";
import { MemoryStorage } from "../storage/memory";
import { VirtualClock } from "../core/clock";
import { err } from "../utils/result";
import { storageError } from "../core/errors";

describe("SlidingWindowRateLimiter Orchestration", () => {
  it("should enforce limits under normal operation", async () => {
    const clock = new VirtualClock(1000);
    const storage = new MemoryStorage();
    const limiter = new SlidingWindowRateLimiter(storage, clock);

    const config = { limit: 2, windowMs: 1000 };

    // Request 1
    const res1 = await limiter.limit(
      { identifier: "user-1", timestamp: clock.now() },
      config
    );
    expect(res1.allowed).toBe(true);
    expect(res1.remaining).toBe(1);

    // Request 2
    const res2 = await limiter.limit(
      { identifier: "user-1", timestamp: clock.now() },
      config
    );
    expect(res2.allowed).toBe(true);
    expect(res2.remaining).toBe(0);

    // Request 3 (blocked)
    const res3 = await limiter.limit(
      { identifier: "user-1", timestamp: clock.now() },
      config
    );
    expect(res3.allowed).toBe(false);
    expect(res3.retryAfterMs).toBe(1000); // 1000 + 1000 - 1000 = 1000
  });

  it("should fail-open when storage error occurs and failOpen option is true", async () => {
    const clock = new VirtualClock(1000);
    
    // Create a failing storage stub
    const failingStorage = {
      update: async () => err(storageError("Redis connection lost")),
      reset: async () => err(storageError("Redis connection lost")),
    };

    // Without failOpen (should throw)
    const strictLimiter = new SlidingWindowRateLimiter(failingStorage, clock, { failOpen: false });
    await expect(
      strictLimiter.limit({ identifier: "user-1", timestamp: clock.now() }, { limit: 10, windowMs: 1000 })
    ).rejects.toThrow("Rate limiting failed: Redis connection lost");

    // With failOpen (should allow)
    const resilientLimiter = new SlidingWindowRateLimiter(failingStorage, clock, { failOpen: true });
    const res = await resilientLimiter.limit(
      { identifier: "user-1", timestamp: clock.now() },
      { limit: 10, windowMs: 1000 }
    );
    expect(res.allowed).toBe(true);
    expect(res.remaining).toBe(0);
  });

  it("should reject invalid configurations", async () => {
    const clock = new VirtualClock(1000);
    const storage = new MemoryStorage();
    const limiter = new SlidingWindowRateLimiter(storage, clock);

    await expect(
      limiter.limit({ identifier: "user-1", timestamp: clock.now() }, { limit: 0, windowMs: 1000 })
    ).rejects.toThrow("Rate limit must be greater than 0");

    await expect(
      limiter.limit({ identifier: "user-1", timestamp: clock.now() }, { limit: 5, windowMs: -10 })
    ).rejects.toThrow("Window duration must be greater than 0");

    await expect(
      limiter.limit({ identifier: "user-1", timestamp: clock.now(), cost: 1.5 }, { limit: 5, windowMs: 1000 })
    ).rejects.toThrow("Request cost must be a non-negative integer");
  });

  it("should fall back to injected clock when timestamp is omitted", async () => {
    const clock = new VirtualClock(2000);
    const storage = new MemoryStorage();
    const limiter = new SlidingWindowRateLimiter(storage, clock);

    const res = await limiter.limit({ identifier: "user-clock" }, { limit: 1, windowMs: 1000 });
    expect(res.allowed).toBe(true);
    expect(res.resetMs).toBe(3000);

    clock.advanceBy(1500);
    const res2 = await limiter.limit({ identifier: "user-clock" }, { limit: 1, windowMs: 1000 });
    expect(res2.allowed).toBe(true);
  });
});
