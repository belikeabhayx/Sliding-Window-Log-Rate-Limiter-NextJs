import { describe, it, expect } from "vitest";
import { ok, err, Result } from "../utils/result";
import { validationError, type RateLimitDomainError } from "../core/errors";

describe("Result Type & Domain Errors", () => {
  it("should handle successful (Ok) cases", () => {
    const res = ok<number, RateLimitDomainError>(42);

    expect(Result.isOk(res)).toBe(true);
    expect(Result.isErr(res)).toBe(false);

    if (Result.isOk(res)) {
      expect(res.value).toBe(42);
    }
  });

  it("should handle error (Err) cases", () => {
    const errorObj = validationError("Invalid window duration");
    const res = err<RateLimitDomainError, number>(errorObj);

    expect(Result.isOk(res)).toBe(false);
    expect(Result.isErr(res)).toBe(true);

    if (Result.isErr(res)) {
      expect(res.error.type).toBe("ValidationError");
      expect(res.error.message).toBe("Invalid window duration");
    }
  });

  it("should support functional operations like map and flatMap", () => {
    const initial = ok<number, RateLimitDomainError>(10);

    const doubled = Result.map(initial, (x) => x * 2);
    expect(Result.unwrapOr(doubled, 0)).toBe(20);

    const flatMapped = Result.flatMap(doubled, (x) =>
      x > 15 ? err(validationError("Value too large")) : ok(x)
    );

    expect(Result.isErr(flatMapped)).toBe(true);
  });
});
