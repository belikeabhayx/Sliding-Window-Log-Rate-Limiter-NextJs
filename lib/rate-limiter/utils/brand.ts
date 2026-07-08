/**
 * A generic type utility to create branded (nominal) types in TypeScript.
 * TypeScript uses structural typing, which allows any string to match another string.
 * Branding attaches an unused property containing a unique tag to a type,
 * forcing the compiler to treat it nominally and prevent type mismatches.
 */
export type Brand<K, T> = K & { readonly __brand: T };

// Branded Strings for Rate Limiting identifiers
export type ClientId = Brand<string, "ClientId">;
export type RateLimitKey = Brand<string, "RateLimitKey">;

// Branded Numbers for Time Units
export type TimestampMs = Brand<number, "TimestampMs">;
export type DurationMs = Brand<number, "DurationMs">;

// Safe runtime type casting utilities (compile-time boundaries only)
export const clientOf = (id: string): ClientId => id as ClientId;
export const rateLimitKeyOf = (key: string): RateLimitKey => key as RateLimitKey;
export const timestampMsOf = (ms: number): TimestampMs => ms as TimestampMs;
export const durationMsOf = (ms: number): DurationMs => ms as DurationMs;
