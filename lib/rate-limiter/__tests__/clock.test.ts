import { describe, it, expect } from "vitest";
import { SystemClock, VirtualClock } from "../core/clock";
import { durationMsOf, timestampMsOf } from "../utils/brand";

describe("Clock Abstraction", () => {
  it("SystemClock should return the current epoch time", () => {
    const clock = new SystemClock();
    const t1 = clock.now();
    expect(t1).toBeGreaterThan(0);
  });

  it("VirtualClock should remain static until manually advanced", () => {
    const clock = new VirtualClock(1000);
    expect(clock.now()).toBe(timestampMsOf(1000));

    clock.advanceBy(durationMsOf(500));
    expect(clock.now()).toBe(timestampMsOf(1500));

    clock.setCurrentTime(timestampMsOf(3000));
    expect(clock.now()).toBe(timestampMsOf(3000));
  });
});
