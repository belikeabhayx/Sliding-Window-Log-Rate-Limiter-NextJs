import { RateLimitKey, TimestampMs, DurationMs } from "../utils/brand";
import { Result } from "../utils/result";
import { RateLimitDomainError } from "./errors";

export interface StorageUpdateResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly resetMs: TimestampMs;
  readonly retryAfterMs: DurationMs;
}

/**
 * Storage defines the persistence contract for rate limit sliding logs.
 * 
 * CRITICAL: Storage implementations MUST guarantee that the `update` method
 * is atomic. Under high concurrency, multiple requests for the same key must
 * not cause race conditions (Read-Modify-Write anomalies) that exceed the limit.
 */
export interface Storage {
  /**
   * Atomically evaluates the rate limit request, updates the logs if allowed,
   * and returns the evaluation results.
   */
  update(
    key: RateLimitKey,
    now: TimestampMs,
    cost: number,
    limit: number,
    windowMs: DurationMs
  ): Promise<Result<StorageUpdateResult, RateLimitDomainError>>;

  /**
   * Clears the logs associated with a rate limit key.
   * Useful for testing, administrative operations, or manual override routes.
   */
  reset(key: RateLimitKey): Promise<Result<void, RateLimitDomainError>>;
}
