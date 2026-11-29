import { Redis, RedisOptions } from "ioredis";
import { RateLimitKey, TimestampMs, DurationMs, timestampMsOf, durationMsOf } from "../utils/brand";
import { Result, ok, err } from "../utils/result";
import { RateLimitDomainError, storageError } from "../core/errors";
import { Storage, StorageUpdateResult } from "../core/storage";

export interface RedisStorageConfig {
  readonly client?: Redis;
  readonly options?: RedisOptions;
}

interface SlidingLogRedis extends Redis {
  evaluateSlidingLog(
    ...args: string[]
  ): Promise<[number, number, number, number]>;
}

const SLIDING_LOG_LUA = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local cost = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local windowMs = tonumber(ARGV[4])
local randSuffix = ARGV[5]

local boundary = now - windowMs

-- 1. Prune timestamps older than (now - windowMs)
redis.call('ZREMRANGEBYSCORE', key, '-inf', boundary)

-- 2. Count active requests remaining in window
local currentCount = redis.call('ZCARD', key)

-- 3. Evaluate capacity
local allowed = (currentCount + cost) <= limit
local remaining = limit - currentCount

if allowed then
  -- Append elements. We need to add \`cost\` members.
  for i = 1, cost do
    local member = now .. ':' .. randSuffix .. ':' .. i
    redis.call('ZADD', key, now, member)
  end
  remaining = limit - (currentCount + cost)
  -- Set TTL to ensure ZSET is cleaned up if inactive
  local ttlSeconds = math.ceil((windowMs + 1000) / 1000)
  redis.call('EXPIRE', key, ttlSeconds)
end

-- 4. Calculate retryAfterMs
local retryAfterMs = 0
if not allowed then
  local slotsNeeded = (currentCount + cost) - limit
  local targetRange = redis.call('ZRANGE', key, slotsNeeded - 1, slotsNeeded - 1, 'WITHSCORES')
  if #targetRange > 0 then
    local targetTimestamp = tonumber(targetRange[2])
    local releaseTime = targetTimestamp + windowMs
    retryAfterMs = math.max(0, releaseTime - now)
  else
    retryAfterMs = windowMs
  end
end

-- 5. Calculate resetMs
local latestRange = redis.call('ZRANGE', key, -1, -1, 'WITHSCORES')
local latestTimestamp = now
if #latestRange > 0 then
  latestTimestamp = tonumber(latestRange[2])
end
local resetMs = latestTimestamp + windowMs

return { allowed and 1 or 0, remaining, resetMs, retryAfterMs }
`;

/**
 * RedisStorage implements the Storage interface for distributed rate limiting.
 * It manages connection lifecycles, maps Redis-specific client errors to
 * domain-specific errors, and registers an atomic Lua script for sliding log operations.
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

    this.redis.on("error", () => {});

    // Register our custom Lua evaluation command
    this.redis.defineCommand("evaluateSlidingLog", {
      numberOfKeys: 1,
      lua: SLIDING_LOG_LUA,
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
    return this.safeCall(async () => {
      const randSuffix = Math.random().toString(36).slice(2, 10);
      const result = await (this.redis as SlidingLogRedis).evaluateSlidingLog(
        key,
        now.toString(),
        cost.toString(),
        limit.toString(),
        windowMs.toString(),
        randSuffix
      );

      const [allowedVal, remaining, resetMs, retryAfterMs] = result;

      return {
        allowed: allowedVal === 1,
        remaining,
        resetMs: timestampMsOf(resetMs),
        retryAfterMs: durationMsOf(retryAfterMs),
      };
    });
  }

  async reset(key: RateLimitKey): Promise<Result<void, RateLimitDomainError>> {
    return this.safeCall(async () => {
      await this.redis.del(key);
    });
  }

  async getActiveTimestamps(
    key: RateLimitKey,
    now: TimestampMs,
    windowMs: DurationMs
  ): Promise<Result<readonly TimestampMs[], RateLimitDomainError>> {
    return this.safeCall(async () => {
      const boundary = now - windowMs;
      const raw = await this.redis.zrangebyscore(
        key,
        `(${boundary}`,
        "+inf",
        "WITHSCORES"
      );
      const timestamps: TimestampMs[] = [];
      for (let i = 1; i < raw.length; i += 2) {
        timestamps.push(timestampMsOf(Number(raw[i])));
      }
      return timestamps;
    });
  }

  async close(): Promise<void> {
    if (!this.isExternalClient) {
      await this.redis.quit();
    }
  }
}
