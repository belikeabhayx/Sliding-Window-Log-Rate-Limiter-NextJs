import { Redis, RedisOptions } from "ioredis";
import { RateLimitKey, TimestampMs, DurationMs } from "../utils/brand";
import { Result, ok, err } from "../utils/result";
import { RateLimitDomainError, storageError } from "../core/errors";
import { Storage, StorageUpdateResult } from "../core/storage";

export interface RedisStorageConfig {
  readonly client?: Redis;
  readonly options?: RedisOptions;
}

/**
 * RedisStorage implements the Storage interface for distributed rate limiting.
 * It manages connection lifecycles, maps Redis-specific client errors to
 * domain-specific errors, and provides a safe call utility.
 */
export class RedisStorage implements Storage {
  private readonly redis: Redis;
  private readonly isExternalClient: boolean;

  constructor(config: RedisStorageConfig = {}) {
    if (config.client) {
      this.redis = config.client;
      this.isExternalClient = true;
    } else {
      this.redis = new Redis({
        host: "127.0.0.1",
        port: 6379,
        maxRetriesPerRequest: 3,
        enableOfflineQueue: false, // Fail fast if Redis is down
        ...config.options,
      });
      this.isExternalClient = false;
    }

    // Prevent uncaught exceptions in Node when Redis connection fails
    this.redis.on("error", () => {
      // Production observability platforms would log telemetry alerts here
    });
  }

  /**
   * Safe execution wrapper that maps ioredis exceptions to domain Result errors.
   */
  protected async safeCall<T>(op: () => Promise<T>): Promise<Result<T, RateLimitDomainError>> {
    try {
      const val = await op();
      return ok(val);
    } catch (e) {
      return err(storageError("Redis operation failed", e));
    }
  }

  async update(
    key: RateLimitKey,
    now: TimestampMs,
    cost: number,
    limit: number,
    windowMs: DurationMs
  ): Promise<Result<StorageUpdateResult, RateLimitDomainError>> {
    // Lua implementation will be written in the next milestone
    return this.safeCall(async () => {
      throw new Error("Redis update not fully implemented");
    });
  }

  async reset(key: RateLimitKey): Promise<Result<void, RateLimitDomainError>> {
    return this.safeCall(async () => {
      await this.redis.del(key);
    });
  }

  /**
   * Closes the connection pool if managed internally.
   */
  async close(): Promise<void> {
    if (!this.isExternalClient) {
      await this.redis.quit();
    }
  }
}
