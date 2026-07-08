import { describe, it, expect } from "vitest";
import { MemoryStorage } from "../storage/memory";
import { rateLimitKeyOf, timestampMsOf, durationMsOf } from "../utils/brand";

describe("MemoryStorage Adapter", () => {
  const key = rateLimitKeyOf("client:123");
  const windowMs = durationMsOf(1000);
  const limit = 3;

  it("should evaluate consecutive requests and track log sizes", async () => {
    const storage = new MemoryStorage();

    // Req 1 at t=100
    const res1 = await storage.update(key, timestampMsOf(100), 1, limit, windowMs);
    expect(res1.ok).toBe(true);
    if (res1.ok) {
      expect(res1.value.allowed).toBe(true);
      expect(res1.value.remaining).toBe(2);
    }
    expect(storage.size).toBe(1);

    // Req 2 at t=200
    const res2 = await storage.update(key, timestampMsOf(200), 1, limit, windowMs);
    if (res2.ok) {
      expect(res2.value.allowed).toBe(true);
      expect(res2.value.remaining).toBe(1);
    }

    // Req 3 at t=300
    const res3 = await storage.update(key, timestampMsOf(300), 1, limit, windowMs);
    if (res3.ok) {
      expect(res3.value.allowed).toBe(true);
      expect(res3.value.remaining).toBe(0);
    }

    // Req 4 at t=400 (should be rejected)
    const res4 = await storage.update(key, timestampMsOf(400), 1, limit, windowMs);
    if (res4.ok) {
      expect(res4.value.allowed).toBe(false);
      expect(res4.value.retryAfterMs).toBe(700); // 100 + 1000 - 400 = 700ms
    }

    // Verify storage internal state
    const rawLog = storage.getLog(key);
    expect(rawLog?.timestamps).toEqual([100, 200, 300]);
  });

  it("should delete keys from the Map when all timestamps expire (GC)", async () => {
    const storage = new MemoryStorage();

    // Add a request at t=100
    await storage.update(key, timestampMsOf(100), 1, limit, windowMs);
    expect(storage.size).toBe(1);

    // Perform an evaluation at t=1200 (past the 1000ms window) with cost 0.
    // The old timestamp (t=100) will be pruned, and since cost is 0,
    // the resulting log is completely empty. The key should be garbage collected.
    const resGC = await storage.update(key, timestampMsOf(1200), 0, limit, windowMs);
    expect(resGC.ok).toBe(true);
    expect(storage.size).toBe(0); // Key is deleted!
  });

  it("should support manual reset of keys", async () => {
    const storage = new MemoryStorage();

    await storage.update(key, timestampMsOf(100), 1, limit, windowMs);
    expect(storage.size).toBe(1);

    const resetRes = await storage.reset(key);
    expect(resetRes.ok).toBe(true);
    expect(storage.size).toBe(0);
    expect(storage.getLog(key)).toBeUndefined();
  });
});
