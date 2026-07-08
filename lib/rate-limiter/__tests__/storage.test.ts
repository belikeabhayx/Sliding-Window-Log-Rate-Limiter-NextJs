import { describe, it, expect } from "vitest";
import type { Storage, StorageUpdateResult } from "../core/storage";
import { ok, type Result } from "../utils/result";
import { type RateLimitDomainError } from "../core/errors";
import { rateLimitKeyOf, timestampMsOf, durationMsOf } from "../utils/brand";

describe("Storage Interface Type Conformance", () => {
  it("should implement a compile-safe mock storage adapter", async () => {
    const mockStorage: Storage = {
      update: async (key, now, cost, limit, windowMs): Promise<Result<StorageUpdateResult, RateLimitDomainError>> => {
        return ok({
          allowed: true,
          remaining: limit - cost,
          resetMs: timestampMsOf(now + windowMs),
          retryAfterMs: durationMsOf(0),
        });
      },
      reset: async (key): Promise<Result<void, RateLimitDomainError>> => {
        return ok(undefined);
      },
    };

    const res = await mockStorage.update(
      rateLimitKeyOf("test-key"),
      timestampMsOf(1000),
      1,
      10,
      durationMsOf(1000)
    );

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.allowed).toBe(true);
      expect(res.value.remaining).toBe(9);
    }
  });
});
