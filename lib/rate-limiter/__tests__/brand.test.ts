import { describe, it, expect } from "vitest";
import {
  clientOf,
  rateLimitKeyOf,
  timestampMsOf,
  durationMsOf,
  type ClientId,
  type RateLimitKey,
} from "../utils/brand";

describe("Branded Types Utilities", () => {
  it("should cast primitive types to branded types correctly", () => {
    const clientId = clientOf("user-123");
    const key = rateLimitKeyOf("rate-limit:user-123");
    const now = timestampMsOf(1672531199000);
    const windowSize = durationMsOf(60000);

    expect(clientId).toBe("user-123");
    expect(key).toBe("rate-limit:user-123");
    expect(now).toBe(1672531199000);
    expect(windowSize).toBe(60000);
  });

  it("should prevent cross-assignment of branded types in TypeScript compiler", () => {
    const clientId = clientOf("user-123");
    
    // Assigning to a standard primitive type should compile fine (covariant behavior)
    const val: string = clientId;
    expect(val).toBe("user-123");

    // @ts-expect-error: ClientId is not assignable to RateLimitKey
    const invalidKey: RateLimitKey = clientId;
    
    expect(invalidKey).toBeDefined();
  });
});
