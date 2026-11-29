import { describe, it, expect } from "vitest";
import { POST, DELETE } from "../../../app/api/check/route";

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

  it("should clear the sliding log on DELETE so subsequent requests are allowed", async () => {
    const identifier = "test-reset-ip";
    const postBody = JSON.stringify({
      identifier,
      limit: 1,
      windowMs: 10000,
    });

    const res1 = await POST(new Request("http://localhost/api/check", { method: "POST", body: postBody }));
    expect(res1.status).toBe(200);

    const res2 = await POST(new Request("http://localhost/api/check", { method: "POST", body: postBody }));
    expect(res2.status).toBe(429);

    const delRes = await DELETE(
      new Request("http://localhost/api/check", {
        method: "DELETE",
        body: JSON.stringify({ identifier, engine: "memory" }),
      })
    );
    expect(delRes.status).toBe(200);
    const delData = await delRes.json();
    expect(delData.reset).toBe(true);

    const res3 = await POST(new Request("http://localhost/api/check", { method: "POST", body: postBody }));
    expect(res3.status).toBe(200);
    const res3Data = await res3.json();
    expect(res3Data.allowed).toBe(true);
  });

  it("should return 400 on malformed JSON, invalid engine, or oversized cost", async () => {
    const badJsonRes = await POST(
      new Request("http://localhost/api/check", {
        method: "POST",
        body: "{not-valid-json",
      })
    );
    expect(badJsonRes.status).toBe(400);

    const badEngineRes = await POST(
      new Request("http://localhost/api/check", {
        method: "POST",
        body: JSON.stringify({
          identifier: "test-bad-engine",
          limit: 5,
          windowMs: 5000,
          engine: "postgres",
        }),
      })
    );
    expect(badEngineRes.status).toBe(400);

    const badCostRes = await POST(
      new Request("http://localhost/api/check", {
        method: "POST",
        body: JSON.stringify({
          identifier: "test-bad-cost",
          limit: 5,
          windowMs: 5000,
          cost: 50000,
        }),
      })
    );
    expect(badCostRes.status).toBe(400);
  });
});
