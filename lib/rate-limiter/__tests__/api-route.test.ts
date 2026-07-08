import { describe, it, expect } from "vitest";
import { POST } from "../../../app/api/check/route";

describe("Next.js API Route Handler", () => {
  it("should return 200 and set rate limit headers when allowed", async () => {
    const req = new Request("http://localhost/api/check", {
      method: "POST",
      body: JSON.stringify({
        identifier: "test-user-ip",
        limit: 5,
        windowMs: 5000,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("X-RateLimit-Limit")).toBe("5");
    expect(res.headers.get("X-RateLimit-Remaining")).toBe("4");
    expect(res.headers.get("X-RateLimit-Reset")).toBeDefined();

    const data = await res.json();
    expect(data.allowed).toBe(true);
  });

  it("should return 429 and set Retry-After when rate limited", async () => {
    // Consume all slots (limit is 1)
    const req1 = new Request("http://localhost/api/check", {
      method: "POST",
      body: JSON.stringify({
        identifier: "test-blocked-ip",
        limit: 1,
        windowMs: 10000,
      }),
    });
    await POST(req1);

    // Second request should trigger 429
    const req2 = new Request("http://localhost/api/check", {
      method: "POST",
      body: JSON.stringify({
        identifier: "test-blocked-ip",
        limit: 1,
        windowMs: 10000,
      }),
    });
    const res = await POST(req2);
    expect(res.status).toBe(429);
    expect(res.headers.get("X-RateLimit-Remaining")).toBe("0");
    expect(res.headers.get("Retry-After")).toBeDefined();

    const data = await res.json();
    expect(data.allowed).toBe(false);
  });

  it("should return 400 when config values are missing", async () => {
    const req = new Request("http://localhost/api/check", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
