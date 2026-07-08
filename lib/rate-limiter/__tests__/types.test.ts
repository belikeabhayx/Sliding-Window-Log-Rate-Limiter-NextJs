import { describe, it, expect } from "vitest";
import type { RateLimiter, RateLimitRequest, RateLimitConfig, RateLimitResponse } from "../core/types";

describe("Rate Limiter Types Contract", () => {
  it("should compile a mock rate limiter conforming to the interface", async () => {
    const mockLimiter: RateLimiter = {
      limit: async (request: RateLimitRequest, config: RateLimitConfig): Promise<RateLimitResponse> => {
        return {
          allowed: true,
          remaining: config.limit - (request.cost ?? 1),
          limit: config.limit,
          resetMs: request.timestamp + config.windowMs,
          retryAfterMs: 0,
        };
      },
    };

    const response = await mockLimiter.limit(
      { identifier: "user-1", timestamp: 1000 },
      { windowMs: 1000, limit: 10 }
    );

    expect(response.allowed).toBe(true);
    expect(response.remaining).toBe(9);
    expect(response.limit).toBe(10);
    expect(response.resetMs).toBe(2000);
    expect(response.retryAfterMs).toBe(0);
  });
});
