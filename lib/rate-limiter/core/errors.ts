export type RateLimitErrorType = "ValidationError" | "StorageError";

/**
 * Represents a structured domain-specific error in the rate limiting system.
 * By defining errors as pure data contracts, we can securely serialize and
 * inspect them, avoiding class prototype chain issues in distributed/edge environments.
 */
export interface RateLimitDomainError {
  readonly type: RateLimitErrorType;
  readonly message: string;
  readonly cause?: unknown;
}

export const validationError = (message: string): RateLimitDomainError => ({
  type: "ValidationError",
  message,
});

export const storageError = (message: string, cause?: unknown): RateLimitDomainError => ({
  type: "StorageError",
  message,
  cause,
});
