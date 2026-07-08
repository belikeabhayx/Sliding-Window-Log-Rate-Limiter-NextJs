import { describe, it, expect, vi } from "vitest";
import { RedisStorage } from "../storage/redis";
import { Redis } from "ioredis";

// Mock ioredis using a class to support constructor instantiation in tests
vi.mock("ioredis", () => {
  class MockRedis {
    on = vi.fn();
    del = vi.fn().mockResolvedValue(1);
    quit = vi.fn().mockResolvedValue("OK");
  }
  return {
    default: MockRedis,
    Redis: MockRedis,
  };
});

describe("RedisStorage Connection Setup", () => {
  it("should initialize using provided client instance", async () => {
    const mockClient = new Redis() as any;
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
});
