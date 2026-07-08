import { TimestampMs, timestampMsOf, DurationMs } from "../utils/brand";

/**
 * Clock abstracts time retrieval to make rate limiting algorithms
 * testable, deterministic, and compatible with simulated replays.
 */
export interface Clock {
  /**
   * Returns the current time as a branded epoch timestamp in milliseconds.
   */
  now(): TimestampMs;
}

/**
 * A clock implementation that wraps the standard JavaScript System clock.
 * Used in production runtime environments.
 */
export class SystemClock implements Clock {
  now(): TimestampMs {
    return timestampMsOf(Date.now());
  }
}

/**
 * A deterministic clock that allows manual time adjustment.
 * Vital for unit testing, concurrency simulation, and request replaying.
 */
export class VirtualClock implements Clock {
  private current: TimestampMs;

  constructor(initialMs: number = 0) {
    this.current = timestampMsOf(initialMs);
  }

  now(): TimestampMs {
    return this.current;
  }

  /**
   * Advance the virtual clock by a specific duration.
   */
  advanceBy(durationMs: number | DurationMs): void {
    this.current = timestampMsOf(this.current + Number(durationMs));
  }

  /**
   * Set the virtual clock to a specific absolute timestamp.
   */
  setCurrentTime(timestampMs: number | TimestampMs): void {
    this.current = timestampMsOf(Number(timestampMs));
  }
}
