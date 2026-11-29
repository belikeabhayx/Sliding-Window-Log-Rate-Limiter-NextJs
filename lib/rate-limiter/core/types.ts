/**
 * Configuration for a rate limiting window.
 */
export interface RateLimitConfig {
  readonly windowMs: number;  // Duration of the sliding window in milliseconds
  readonly limit: number;     // Maximum number of requests allowed in the window
}

/**
 * The input properties required to perform a rate limit check.
 */
export interface RateLimitRequest {
  readonly identifier: string; // Unique key representing the client (e.g., IP, User ID)
  readonly timestamp?: number; // Optional epoch timestamp in ms (defaults to injected clock)
  readonly cost?: number;      // The resource cost of the request (defaults to 1)
}

/**
 * The result of a rate limit evaluation.
 */
export interface RateLimitResponse {
  readonly allowed: boolean;      // True if the request is accepted, false if rate limited
  readonly remaining: number;    // The remaining number of requests allowed within the current window
  readonly limit: number;        // The maximum allowed limit for the client
  readonly resetMs: number;      // Epoch timestamp in milliseconds when the limit fully resets
  readonly retryAfterMs: number; // Duration in milliseconds the client must wait before retrying (0 if allowed)
}

/**
 * The core contract that any Rate Limiter implementation must satisfy.
 * By decoupling the interface from the storage adapter and the routing layer,
 * we enable painless mocking, testing, and swapping of storage backends (e.g. Memory to Redis).
 */
export interface RateLimiter {
  limit(request: RateLimitRequest, config: RateLimitConfig): Promise<RateLimitResponse>;
}
