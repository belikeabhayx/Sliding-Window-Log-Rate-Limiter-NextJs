import { TimestampMs, timestampMsOf, DurationMs, durationMsOf } from "../utils/brand";
import { RateLimitConfig } from "./types";

export interface SlidingLogState {
  readonly timestamps: readonly TimestampMs[];
}

export const emptySlidingLog = (): SlidingLogState => ({
  timestamps: [],
});

/**
 * Pure functions for the Sliding Window Log state transitions.
 * This file contains no side-effects, no database access, and no clock reads.
 */
export const SlidingLog = {
  /**
   * Prune timestamps older than (now - windowMs).
   */
  prune(state: SlidingLogState, now: TimestampMs, windowMs: DurationMs): SlidingLogState {
    const boundary = now - windowMs;
    const active = state.timestamps.filter((t) => t > boundary);
    return { timestamps: active };
  },

  /**
   * Evaluates if a request can be accepted under the given config.
   * Returns the decision, retry-after calculations, and the NEXT state.
   */
  evaluate(
    state: SlidingLogState,
    now: TimestampMs,
    cost: number,
    config: RateLimitConfig
  ): {
    readonly allowed: boolean;
    readonly remaining: number;
    readonly resetMs: TimestampMs;
    readonly retryAfterMs: DurationMs;
    readonly nextState: SlidingLogState;
  } {
    // 1. Prune stale timestamps first
    const prunedState = SlidingLog.prune(state, now, durationMsOf(config.windowMs));
    const currentCount = prunedState.timestamps.length;

    // 2. Evaluate capacity
    const allowed = currentCount + cost <= config.limit;
    
    let nextTimestamps = prunedState.timestamps;
    let remaining = config.limit - currentCount;

    if (allowed) {
      // Append the new request's timestamp (multiplied by cost if cost > 1)
      const additions = Array<TimestampMs>(cost).fill(now);
      nextTimestamps = [...nextTimestamps, ...additions];
      remaining = config.limit - nextTimestamps.length;
    }

    // 3. Calculate reset timestamp (when the window will be completely empty again)
    const latestTimestamp = nextTimestamps.length > 0 
      ? nextTimestamps[nextTimestamps.length - 1] 
      : now;
    const resetMs = timestampMsOf(latestTimestamp + config.windowMs);

    // 4. Calculate retryAfterMs if rate limited
    let retryAfterMs = durationMsOf(0);
    if (!allowed) {
      const slotsNeeded = (currentCount + cost) - config.limit;
      const targetIndex = slotsNeeded - 1;
      
      if (targetIndex >= 0 && targetIndex < prunedState.timestamps.length) {
        const targetTimestamp = prunedState.timestamps[targetIndex];
        const releaseTime = targetTimestamp + config.windowMs;
        const waitTime = Math.max(0, releaseTime - now);
        retryAfterMs = durationMsOf(waitTime);
      } else {
        retryAfterMs = durationMsOf(config.windowMs);
      }
    }

    return {
      allowed,
      remaining: Math.max(0, remaining),
      resetMs,
      retryAfterMs,
      nextState: { timestamps: nextTimestamps },
    };
  }
};
