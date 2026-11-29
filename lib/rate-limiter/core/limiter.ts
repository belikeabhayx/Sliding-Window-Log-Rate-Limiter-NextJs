import { RateLimiter, RateLimitRequest, RateLimitConfig, RateLimitResponse } from "./types";
import { Clock } from "./clock";
import { Storage } from "./storage";
import { rateLimitKeyOf, timestampMsOf, durationMsOf } from "../utils/brand";

export interface RateLimiterOptions {
  readonly failOpen?: boolean;
}

/**
 * SlidingWindowRateLimiter is the orchestration layer (the "imperative shell")
 * of our rate limiting system. It coordinates configuration validation, key mapping,
 * clock queries, and storage state transitions.
 */
export class SlidingWindowRateLimiter implements RateLimiter {
  constructor(
    private readonly storage: Storage,
    private readonly clock: Clock,
    private readonly options: RateLimiterOptions = {}
  ) {}

  async limit(
    request: RateLimitRequest,
    config: RateLimitConfig
  ): Promise<RateLimitResponse> {
    // 1. Validation Constraints
    if (!Number.isFinite(config.limit) || config.limit <= 0) {
      throw new Error("Rate limit must be greater than 0");
    }
    if (!Number.isFinite(config.windowMs) || config.windowMs <= 0) {
      throw new Error("Window duration must be greater than 0");
    }
    const cost = request.cost ?? 1;
    if (!Number.isInteger(cost) || cost < 0) {
      throw new Error("Request cost must be a non-negative integer");
    }

    // 2. Map domain parameters to branded types
    const key = rateLimitKeyOf(`rate-limit:${request.identifier}`);
    const now =
      request.timestamp !== undefined
        ? timestampMsOf(request.timestamp)
        : this.clock.now();
    const windowMs = durationMsOf(config.windowMs);

    // 3. Atomically update storage state
    const result = await this.storage.update(key, now, cost, config.limit, windowMs);

    // 4. Map failures according to error tolerance strategies
    if (!result.ok) {
      if (this.options.failOpen) {
        // Fail-open: prioritize system availability over rate-limit enforcement.
        // We log the error in production and allow the request.
        return {
          allowed: true,
          remaining: 0,
          limit: config.limit,
          resetMs: timestampMsOf(now + config.windowMs),
          retryAfterMs: durationMsOf(0),
        };
      }
      throw new Error(`Rate limiting failed: ${result.error.message}`);
    }

    const { allowed, remaining, resetMs, retryAfterMs } = result.value;

    return {
      allowed,
      remaining,
      limit: config.limit,
      resetMs,
      retryAfterMs,
    };
  }
}
