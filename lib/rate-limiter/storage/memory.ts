import { RateLimitKey, TimestampMs, DurationMs } from "../utils/brand";
import { Result, ok } from "../utils/result";
import { RateLimitDomainError } from "../core/errors";
import { Storage, StorageUpdateResult } from "../core/storage";
import { SlidingLog, SlidingLogState, emptySlidingLog } from "../core/sliding-log";

/**
 * MemoryStorage implements the Storage contract using an in-memory Map.
 * 
 * It automatically cleans up expired rate limiting entries (garbage collection)
 * when their timestamp logs become empty after pruning, preventing memory leaks.
 */
export class MemoryStorage implements Storage {
  private readonly db = new Map<string, SlidingLogState>();

  async update(
    key: RateLimitKey,
    now: TimestampMs,
    cost: number,
    limit: number,
    windowMs: DurationMs
  ): Promise<Result<StorageUpdateResult, RateLimitDomainError>> {
    // 1. Fetch current logs for the key or start with an empty log
    const state = this.db.get(key) ?? emptySlidingLog();

    // 2. Evaluate the sliding window log state transition
    const { allowed, remaining, resetMs, retryAfterMs, nextState } = 
      SlidingLog.evaluate(state, now, cost, { limit, windowMs: Number(windowMs) });

    // 3. Garbage Collection: If the client's log has no active timestamps,
    // remove the key completely from the Map to release memory.
    if (nextState.timestamps.length === 0) {
      this.db.delete(key);
    } else {
      this.db.set(key, nextState);
    }

    return ok({
      allowed,
      remaining,
      resetMs,
      retryAfterMs,
    });
  }

  async reset(key: RateLimitKey): Promise<Result<void, RateLimitDomainError>> {
    this.db.delete(key);
    return ok(undefined);
  }

  /**
   * Returns the current number of active client keys tracked in memory.
   * Useful for instrumentation, metrics, and unit tests.
   */
  get size(): number {
    return this.db.size;
  }

  /**
   * Retrieves the raw log state for a given key.
   * Primarily used for debugging and inspector interfaces.
   */
  getLog(key: RateLimitKey): SlidingLogState | undefined {
    return this.db.get(key);
  }
}
