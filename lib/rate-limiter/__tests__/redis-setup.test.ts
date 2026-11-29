import { describe, it, expect, vi } from "vitest";
import { RedisStorage } from "../storage/redis";
import { Redis } from "ioredis";
import { rateLimitKeyOf, timestampMsOf, durationMsOf } from "../utils/brand";

// Mock ioredis with connection functions and the custom Lua command
vi.mock("ioredis", () => {
  class MockRedis {
    on = vi.fn();
    del = vi.fn().mockResolvedValue(1);
    quit = vi.fn().mockResolvedValue("OK");
    defineCommand = vi.fn();
    // Mock the custom command returned from defineCommand registry
    evaluateSlidingLog = vi.fn().mockResolvedValue([1, 2, 2000, 0]);
  }
  return {
    default: MockRedis,
    Redis: MockRedis,
  };
});

type MockRedisClient = Redis & {
  evaluateSlidingLog: ReturnType<typeof vi.fn>;
  quit: ReturnType<typeof vi.fn>;
};

describe("RedisStorage Integration & Setup", () => {
  it("should initialize using provided client instance", async () => {
    const mockClient = new Redis() as unknown as MockRedisClient;
    const storage = new RedisStorage({ client: mockClient });

    expect(storage).toBeDefined();
    await storage.close();
    expect(mockClient.quit).not.toHaveBeenCalled(); // Externally owned client must not be closed
  });

  it("should initialize and close internal client", async () => {
    const storage = new RedisStorage();
    expect(storage).toBeDefined();

    await storage.close();
  });

  it("should execute and parse evaluateSlidingLog response values", async () => {
    const mockClient = new Redis() as unknown as MockRedisClient;
    const storage = new RedisStorage({ client: mockClient });

    const res = await storage.update(
      rateLimitKeyOf("user-1"),
      timestampMsOf(1000),
      1,
      10,
      durationMsOf(1000)
    );

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.allowed).toBe(true);
      expect(res.value.remaining).toBe(2);
      expect(res.value.resetMs).toBe(2000);
      expect(res.value.retryAfterMs).toBe(0);
    }

    // Verify correct mapping of arguments (keys and values)
    expect(mockClient.evaluateSlidingLog).toHaveBeenCalledWith(
      rateLimitKeyOf("user-1"),
      "1000", // now
      "1",    // cost
      "10",   // limit
      "1000", // windowMs
      expect.any(String) // randSuffix
    );
  });
});
