import { describe, it, expect } from "vitest";
import { SlidingLog, emptySlidingLog } from "../core/sliding-log";
import { timestampMsOf } from "../utils/brand";

describe("Sliding Log Pure Domain Logic", () => {
  const config = { windowMs: 1000, limit: 3 };

  it("should accept requests within limit and track state", () => {
    let state = emptySlidingLog();

    // First request
    const eval1 = SlidingLog.evaluate(state, timestampMsOf(100), 1, config);
    expect(eval1.allowed).toBe(true);
    expect(eval1.remaining).toBe(2);
    expect(eval1.resetMs).toBe(timestampMsOf(1100));
    state = eval1.nextState;

    // Second request
    const eval2 = SlidingLog.evaluate(state, timestampMsOf(200), 1, config);
    expect(eval2.allowed).toBe(true);
    expect(eval2.remaining).toBe(1);
    state = eval2.nextState;

    // Third request
    const eval3 = SlidingLog.evaluate(state, timestampMsOf(300), 1, config);
    expect(eval3.allowed).toBe(true);
    expect(eval3.remaining).toBe(0);
    state = eval3.nextState;

    expect(state.timestamps).toEqual([100, 200, 300]);
  });

  it("should reject requests exceeding limit and calculate retryAfterMs", () => {
    const state = {
      timestamps: [timestampMsOf(100), timestampMsOf(200), timestampMsOf(300)]
    };

    // Fourth request at t=500
    const evaluation = SlidingLog.evaluate(state, timestampMsOf(500), 1, config);
    expect(evaluation.allowed).toBe(false);
    expect(evaluation.remaining).toBe(0);
    
    // We need 1 slot. Oldest is at t=100. Slides out at 100 + 1000 = 1100.
    // Wait duration = 1100 - 500 = 600ms.
    expect(evaluation.retryAfterMs).toBe(600);
    expect(evaluation.nextState.timestamps).toEqual(state.timestamps); // State remains unmodified on rejection
  });

  it("should prune old timestamps dynamically", () => {
    const state = {
      timestamps: [timestampMsOf(100), timestampMsOf(200), timestampMsOf(300)]
    };

    // Request at t=1150. Window is [150, 1150]. t=100 should be pruned.
    const evaluation = SlidingLog.evaluate(state, timestampMsOf(1150), 1, config);
    expect(evaluation.allowed).toBe(true);
    expect(evaluation.remaining).toBe(0);
    expect(evaluation.nextState.timestamps).toEqual([200, 300, 1150]);
  });

  it("should handle custom cost parameters", () => {
    const state = emptySlidingLog();

    // Heavy request costing 2 units
    const evaluation = SlidingLog.evaluate(state, timestampMsOf(100), 2, config);
    expect(evaluation.allowed).toBe(true);
    expect(evaluation.remaining).toBe(1);
    expect(evaluation.nextState.timestamps).toEqual([100, 100]);
  });
});
