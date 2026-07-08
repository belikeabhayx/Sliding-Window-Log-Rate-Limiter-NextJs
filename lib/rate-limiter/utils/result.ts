/**
 * Result is a functional representation of a computation that can either
 * succeed (Ok) or fail (Err).
 * 
 * Instead of throwing exceptions (which are untyped in TypeScript/JavaScript),
 * functions return a Result, making failure modes explicit in the type system.
 */
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

/**
 * Wraps a value in a successful Result.
 */
export const ok = <T, E = never>(value: T): Result<T, E> => ({
  ok: true,
  value,
});

/**
 * Wraps an error in a failed Result.
 */
export const err = <E, T = never>(error: E): Result<T, E> => ({
  ok: false,
  error,
});

export const Result = {
  isOk<T, E>(result: Result<T, E>): result is Result<T, E> & { readonly ok: true } {
    return result.ok;
  },

  isErr<T, E>(result: Result<T, E>): result is Result<T, E> & { readonly ok: false } {
    return !result.ok;
  },

  map<T, E, U>(result: Result<T, E>, fn: (val: T) => U): Result<U, E> {
    return result.ok ? ok(fn(result.value)) : result;
  },

  flatMap<T, E, U>(result: Result<T, E>, fn: (val: T) => Result<U, E>): Result<U, E> {
    return result.ok ? fn(result.value) : result;
  },

  unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {
    return result.ok ? result.value : fallback;
  },
};
