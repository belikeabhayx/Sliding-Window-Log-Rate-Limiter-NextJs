import React from "react";
import Link from "next/link";
import { CodeBlock } from "./CodeBlock";
import { InteractiveWalkthrough } from "./InteractiveWalkthrough";

const TOC_ITEMS = [
  { id: "what-is-it", label: "1. What Is Rate Limiting?" },
  { id: "why-sliding-log", label: "2. Fixed vs. Sliding Log" },
  { id: "algorithm", label: "3. The 4-Step Algorithm" },
  { id: "walkthrough", label: "4. Interactive Trace" },
  { id: "architecture", label: "5. Project Architecture" },
  { id: "build-it", label: "6. Build It Yourself" },
  { id: "tradeoffs", label: "7. Testing & Trade-offs" },
];

const CODE_BRAND_RESULT = `// lib/rate-limiter/utils/brand.ts
export type Brand<K, T> = K & { readonly __brand: T };
export type RateLimitKey = Brand<string, "RateLimitKey">;
export type TimestampMs = Brand<number, "TimestampMs">;
export type DurationMs = Brand<number, "DurationMs">;

// lib/rate-limiter/utils/result.ts
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };`;

const CODE_SLIDING_LOG = `// lib/rate-limiter/core/sliding-log.ts
export const SlidingLog = {
  prune(state: SlidingLogState, now: TimestampMs, windowMs: DurationMs): SlidingLogState {
    const boundary = now - windowMs;
    return { timestamps: state.timestamps.filter((t) => t > boundary) };
  },

  evaluate(state: SlidingLogState, now: TimestampMs, cost: number, config: RateLimitConfig) {
    const pruned = SlidingLog.prune(state, now, durationMsOf(config.windowMs));
    const currentCount = pruned.timestamps.length;
    const allowed = currentCount + cost <= config.limit;

    let nextTimestamps = pruned.timestamps;
    let remaining = config.limit - currentCount;

    if (allowed) {
      nextTimestamps = [...nextTimestamps, ...Array<TimestampMs>(cost).fill(now)];
      remaining = config.limit - nextTimestamps.length;
    }

    let retryAfterMs = durationMsOf(0);
    if (!allowed) {
      const slotsNeeded = currentCount + cost - config.limit;
      const targetIndex = slotsNeeded - 1;
      const releaseTime = pruned.timestamps[targetIndex] + config.windowMs;
      retryAfterMs = durationMsOf(Math.max(0, releaseTime - now));
    }

    return { allowed, remaining: Math.max(0, remaining), retryAfterMs, nextState: { timestamps: nextTimestamps } };
  },
};`;

const CODE_MEMORY_STORAGE = `// lib/rate-limiter/storage/memory.ts
export class MemoryStorage implements Storage {
  private readonly db = new Map<string, SlidingLogState>();

  async update(key: RateLimitKey, now: TimestampMs, cost: number, limit: number, windowMs: DurationMs) {
    const state = this.db.get(key) ?? emptySlidingLog();
    const { allowed, remaining, resetMs, retryAfterMs, nextState } =
      SlidingLog.evaluate(state, now, cost, { limit, windowMs: Number(windowMs) });

    // Garbage collect empty keys so inactive users don't leak memory
    if (nextState.timestamps.length === 0) {
      this.db.delete(key);
    } else {
      this.db.set(key, nextState);
    }

    return ok({ allowed, remaining, resetMs, retryAfterMs });
  }
}`;

const CODE_REDIS_LUA = `-- Atomic Lua script inside lib/rate-limiter/storage/redis.ts
local key = KEYS[1]
local now = tonumber(ARGV[1])
local cost = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local windowMs = tonumber(ARGV[4])
local randSuffix = ARGV[5]

-- 1. Prune expired timestamps
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - windowMs)
local currentCount = redis.call('ZCARD', key)

-- 2. Check capacity & record cost members atomically
local allowed = (currentCount + cost) <= limit
if allowed then
  for i = 1, cost do
    redis.call('ZADD', key, now, now .. ':' .. randSuffix .. ':' .. i)
  end
  redis.call('EXPIRE', key, math.ceil((windowMs + 1000) / 1000))
end`;

const CODE_LIMITER = `// lib/rate-limiter/core/limiter.ts
export class SlidingWindowRateLimiter implements RateLimiter {
  constructor(
    private readonly storage: Storage,
    private readonly clock: Clock,
    private readonly options: RateLimiterOptions = {}
  ) {}

  async limit(request: RateLimitRequest, config: RateLimitConfig): Promise<RateLimitResponse> {
    const key = rateLimitKeyOf(\`rate-limit:\${request.identifier}\`);
    const now = request.timestamp !== undefined ? timestampMsOf(request.timestamp) : this.clock.now();
    const cost = request.cost ?? 1;

    const result = await this.storage.update(key, now, cost, config.limit, durationMsOf(config.windowMs));
    if (!result.ok) {
      if (this.options.failOpen) {
        return { allowed: true, remaining: 0, limit: config.limit, resetMs: now + config.windowMs, retryAfterMs: 0 };
      }
      throw new Error(\`Rate limiting failed: \${result.error.message}\`);
    }

    return { ...result.value, limit: config.limit };
  }
}`;

const CODE_CURL = `# Test your rate limiter locally
curl -i -X POST http://localhost:3000/api/check \\
  -H "Content-Type: application/json" \\
  -d '{"identifier":"alice","limit":3,"windowMs":5000,"cost":1,"engine":"memory"}'

# Inspect active timestamps in the current window
curl "http://localhost:3000/api/check?identifier=alice&windowMs=5000&engine=memory"

# Reset Alice's log
curl -X DELETE http://localhost:3000/api/check \\
  -H "Content-Type: application/json" \\
  -d '{"identifier":"alice","engine":"memory"}'`;

export function HowItWorksGuide() {
  return (
    <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-5 py-5 sm:py-8 flex flex-col lg:flex-row gap-5 lg:gap-8 lg:items-start">
      {/* Mobile/Tablet Quick Jump Bar */}
      <nav
        className="lg:hidden w-full bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs"
        aria-label="Guide sections"
      >
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
          On This Page
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TOC_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="text-[11px] font-medium text-slate-600 hover:text-indigo-700 bg-slate-100/80 hover:bg-indigo-50 rounded-lg px-2.5 py-1 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Left Sticky Table of Contents */}
      <aside className="hidden lg:block w-56 shrink-0 sticky top-6 self-start">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
            On This Page
          </div>
          <nav className="flex flex-col gap-1" aria-label="Guide sections">
            {TOC_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs text-slate-600 hover:text-indigo-700 hover:bg-indigo-50/70 rounded-lg px-2.5 py-1.5 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 text-xs font-semibold transition-colors shadow-2xs"
            >
              <span>Open Simulator</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="w-full min-w-0 lg:flex-1 space-y-5 sm:space-y-8 pb-12">
        {/* Hero */}
        <section className="w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-2xs">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            Complete Beginner-to-Builder Guide
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How the Sliding Window Log Rate Limiter Works
          </h1>
          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-3xl">
            A rate limiter protects your API from abuse, brute-force logins, and
            accidental traffic spikes. In this guide, you&apos;ll learn why the{" "}
            <strong className="font-semibold text-slate-800">
              Sliding Window Log
            </strong>{" "}
            algorithm is the gold standard for strict accuracy—and how to build
            this exact TypeScript + Redis + Next.js implementation from scratch.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {[
              "Zero Boundary Spikes",
              "Exact Retry-After",
              "Memory + Redis Lua",
              "Deterministic Tests",
            ].map((badge) => (
              <span
                key={badge}
                className="rounded-lg bg-slate-100 border border-slate-200/70 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-xs font-semibold transition-colors shadow-2xs"
            >
              <span>Try the Live Simulator</span>
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href="#build-it"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2.5 text-xs font-medium transition-colors"
            >
              Jump to Build Guide
            </a>
          </div>
        </section>

        {/* 1. What Is Rate Limiting? */}
        <section
          id="what-is-it"
          className="scroll-mt-6 w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-2xs"
        >
          <h2 className="text-lg font-bold text-slate-900">
            1. What Is Rate Limiting?
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Imagine a club bouncer holding a{" "}
            <strong className="font-semibold text-slate-800">
              rolling 5-second stopwatch
            </strong>{" "}
            and a notepad. Every time Alice walks in, the bouncer writes down
            the exact timestamp. Before letting Alice in again, the bouncer
            crosses off any timestamps older than 5 seconds and checks if the
            remaining list is still below the limit.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-5">
            {[
              {
                title: "Brute-Force Protection",
                desc: "Block credential stuffing by capping login attempts to 5 per rolling minute per user.",
                pill: "5 max · 60s",
              },
              {
                title: "Fair API Quotas",
                desc: "Prevent a single noisy client from starving other users on shared endpoints.",
                pill: "20 max · 10s",
              },
              {
                title: "Protect Heavy Endpoints",
                desc: "Use weighted request cost (e.g. cost = 3) for expensive file uploads or AI calls.",
                pill: "3 max · 30s",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <span className="inline-block rounded-md bg-white border border-slate-200/80 px-2 py-0.5 text-[10px] font-mono text-slate-500">
                  {card.pill}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-slate-900">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Fixed Window vs Sliding Window Log */}
        <section
          id="why-sliding-log"
          className="scroll-mt-6 w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-2xs"
        >
          <h2 className="text-lg font-bold text-slate-900">
            2. Why Sliding Window Log Beats Fixed Window
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            A naive{" "}
            <strong className="font-semibold text-slate-800">
              Fixed Window
            </strong>{" "}
            counter resets on strict clock boundaries (like every 10 seconds).
            If the limit is 3 requests per 10s, a user can send 3 requests at{" "}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              00:09
            </code>{" "}
            and 3 more at{" "}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              00:11
            </code>
            —pushing <strong className="text-rose-600">6 requests in 2 seconds</strong>{" "}
            (2× the limit!).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-4">
              <div className="text-xs font-semibold text-rose-700 uppercase tracking-wider">
                Fixed Window (2× Boundary Spike)
              </div>
              <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs font-mono">
                <div className="flex-1 rounded-lg bg-white border border-rose-200 p-2.5 text-center">
                  <div className="text-[10px] text-slate-400">00:00 – 00:10</div>
                  <div className="mt-1 font-semibold text-slate-800">
                    3 reqs at 00:09
                  </div>
                </div>
                <span className="text-rose-500 font-bold text-center hidden sm:inline">
                  |
                </span>
                <div className="flex-1 rounded-lg bg-white border border-rose-200 p-2.5 text-center">
                  <div className="text-[10px] text-slate-400">00:10 – 00:20</div>
                  <div className="mt-1 font-semibold text-slate-800">
                    3 reqs at 00:11
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-xs text-rose-700">
                6 requests slip through in 2 seconds because the counter resets
                at 00:10.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
              <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                Sliding Window Log (Strict Enforcement)
              </div>
              <div className="mt-3 rounded-lg bg-white border border-emerald-200 p-2.5 text-center text-xs font-mono">
                <div className="text-[10px] text-slate-400">
                  Rolling lookback at 00:11 → [00:01, 00:11]
                </div>
                <div className="mt-1 font-semibold text-emerald-700">
                  Sees 3 entries from 00:09 → Blocks 00:11 (429)
                </div>
              </div>
              <p className="mt-2.5 text-xs text-emerald-700">
                No rolling 10-second interval can ever exceed 3 requests, no
                matter when bursts happen.
              </p>
            </div>
          </div>
        </section>

        {/* 3. The 4-Step Algorithm */}
        <section
          id="algorithm"
          className="scroll-mt-6 w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-2xs"
        >
          <h2 className="text-lg font-bold text-slate-900">
            3. The Sliding Window Log Algorithm in 4 Steps
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every incoming request runs these four steps atomically:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
            {[
              {
                num: "01",
                title: "Prune expired timestamps",
                desc: "Compute boundary = now - windowMs. Keep only timestamps strictly greater than boundary.",
              },
              {
                num: "02",
                title: "Evaluate capacity + cost",
                desc: "Check if active.length + cost <= limit. Standard requests have cost = 1.",
              },
              {
                num: "03",
                title: "Record timestamps on allow",
                desc: "If allowed, append cost copies of now to the log. If blocked, leave the log untouched.",
              },
              {
                num: "04",
                title: "Compute exact Retry-After",
                desc: "When blocked, look up the oldest timestamp that must expire to free enough slots: target + windowMs - now.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-600">
                    {step.num}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {step.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Interactive Trace */}
        <section id="walkthrough" className="scroll-mt-6 w-full min-w-0">
          <h2 className="text-lg font-bold text-slate-900 mb-3">
            4. Interactive Step-by-Step Trace
          </h2>
          <InteractiveWalkthrough />
        </section>

        {/* 5. Architecture */}
        <section
          id="architecture"
          className="scroll-mt-6 w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-2xs"
        >
          <h2 className="text-lg font-bold text-slate-900">
            5. Project Architecture: Functional Core, Imperative Shell
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Instead of mixing database calls, system clocks, and rate-limit math
            together, this project separates{" "}
            <strong className="font-semibold text-slate-800">
              pure domain logic
            </strong>{" "}
            from{" "}
            <strong className="font-semibold text-slate-800">
              storage and HTTP I/O
            </strong>
            . That makes the math 100% deterministic and lets us swap Memory and
            Redis behind a single interface.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                layer: "HTTP Layer",
                file: "app/api/check/route.ts",
                role: "Validates JSON, calls limiter, sets X-RateLimit-* & Retry-After headers.",
              },
              {
                layer: "Orchestrator",
                file: "lib/rate-limiter/core/limiter.ts",
                role: "Brands keys/times, calls Storage, handles failOpen resilience.",
              },
              {
                layer: "Storage Adapters",
                file: "lib/rate-limiter/storage/",
                role: "MemoryStorage (Map + GC) and RedisStorage (atomic Lua ZSET).",
              },
              {
                layer: "Pure Domain Core",
                file: "lib/rate-limiter/core/sliding-log.ts",
                role: "Zero side effects: pure prune() & evaluate() state transitions.",
              },
            ].map((box) => (
              <div
                key={box.layer}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
              >
                <div className="text-xs font-semibold text-indigo-700">
                  {box.layer}
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-500 break-all">
                  {box.file}
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {box.role}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Build It Yourself */}
        <section
          id="build-it"
          className="scroll-mt-6 w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-2xs space-y-6"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              6. Build It Yourself in 6 Steps
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Follow these six building blocks in order to recreate this rate
              limiter in your own TypeScript / Next.js project.
            </p>
          </div>

          {/* Step 1 */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Step 1 — Define Branded Types &amp; Explicit Result Errors
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Branded types prevent accidentally passing a raw{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                DurationMs
              </code>{" "}
              where a{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                TimestampMs
              </code>{" "}
              is expected, and{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                Result&lt;T, E&gt;
              </code>{" "}
              makes storage failures explicit.
            </p>
            <CodeBlock
              title="utils/brand.ts & utils/result.ts"
              language="TypeScript"
              code={CODE_BRAND_RESULT}
            />
          </div>

          {/* Step 2 */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Step 2 — Implement the Pure Sliding Window Log Engine
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              No clocks, no databases—just pure array filtering, capacity
              checking, and exact{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                retryAfterMs
              </code>{" "}
              math.
            </p>
            <CodeBlock
              title="lib/rate-limiter/core/sliding-log.ts"
              language="TypeScript"
              code={CODE_SLIDING_LOG}
            />
          </div>

          {/* Step 3 */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Step 3 — Build the In-Memory Storage Adapter (with GC)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Store each user&apos;s log in a{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">Map</code>{" "}
              and delete the key whenever all timestamps expire so memory stays
              bounded.
            </p>
            <CodeBlock
              title="lib/rate-limiter/storage/memory.ts"
              language="TypeScript"
              code={CODE_MEMORY_STORAGE}
            />
          </div>

          {/* Step 4 */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Step 4 — Add Distributed Redis Storage with an Atomic Lua Script
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Why Lua? If two servers read{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">ZCARD</code>{" "}
              at the exact same millisecond, both see 9/10 and both allow the
              request—exceeding the limit. Redis runs Lua scripts{" "}
              <strong className="font-semibold text-slate-800">
                atomically in a single thread
              </strong>
              , eliminating race conditions.
            </p>
            <CodeBlock
              title="lib/rate-limiter/storage/redis.ts (Lua)"
              language="Lua"
              code={CODE_REDIS_LUA}
            />
          </div>

          {/* Step 5 */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Step 5 — Wire the Orchestrator with Clock &amp; Fail-Open
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              The orchestrator injects a{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">Clock</code>{" "}
              and{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                Storage
              </code>
              . If Redis goes offline and{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                failOpen: true
              </code>{" "}
              is set, requests are allowed instead of taking down your API.
            </p>
            <CodeBlock
              title="lib/rate-limiter/core/limiter.ts"
              language="TypeScript"
              code={CODE_LIMITER}
            />
          </div>

          {/* Step 6 */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Step 6 — Expose HTTP Endpoints &amp; Test with curl
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              In{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                app/api/check/route.ts
              </code>
              , return{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">200</code>{" "}
              or{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">429</code>{" "}
              with standard{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                X-RateLimit-Limit
              </code>
              ,{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                X-RateLimit-Remaining
              </code>
              , and{" "}
              <code className="font-mono bg-slate-100 px-1 rounded">
                Retry-After
              </code>{" "}
              headers.
            </p>
            <CodeBlock
              title="Terminal (test /api/check)"
              language="bash"
              code={CODE_CURL}
            />
          </div>
        </section>

        {/* 7. Testing & Trade-offs */}
        <section
          id="tradeoffs"
          className="scroll-mt-6 w-full min-w-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:p-7 shadow-2xs"
        >
          <h2 className="text-lg font-bold text-slate-900">
            7. Testing &amp; Algorithm Trade-offs
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Because{" "}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              VirtualClock
            </code>{" "}
            lets tests jump forward in time with{" "}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              clock.advanceBy(1500)
            </code>
            , all 30 unit tests run in milliseconds with zero{" "}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              setTimeout
            </code>{" "}
            flakiness.
          </p>

          <div className="mt-5 w-full max-w-full overflow-x-auto">
            <table className="w-full min-w-[540px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Algorithm</th>
                  <th className="py-2.5 pr-4 font-semibold">Boundary Spikes</th>
                  <th className="py-2.5 pr-4 font-semibold">Memory</th>
                  <th className="py-2.5 pr-4 font-semibold">Exact Retry-After</th>
                  <th className="py-2.5 font-semibold">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    Fixed Window
                  </td>
                  <td className="py-3 pr-4 text-rose-600">Yes (up to 2×)</td>
                  <td className="py-3 pr-4 font-mono">O(1)</td>
                  <td className="py-3 pr-4">Approximate</td>
                  <td className="py-3">Coarse quotas</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-slate-900">
                    Token Bucket
                  </td>
                  <td className="py-3 pr-4 text-amber-600">Controlled bursts</td>
                  <td className="py-3 pr-4 font-mono">O(1)</td>
                  <td className="py-3 pr-4">Refill-based</td>
                  <td className="py-3">Traffic shaping</td>
                </tr>
                <tr className="bg-indigo-50/40">
                  <td className="py-3 pr-4 font-semibold text-indigo-700">
                    Sliding Window Log
                  </td>
                  <td className="py-3 pr-4 text-emerald-600 font-medium">
                    None (strict)
                  </td>
                  <td className="py-3 pr-4 font-mono">O(limit)</td>
                  <td className="py-3 pr-4 text-emerald-600 font-medium">
                    Exact ms
                  </td>
                  <td className="py-3">Logins, strict APIs</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 rounded-xl bg-indigo-50/70 border border-indigo-200/80 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Ready to see it in action?
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Watch timestamps glide and prune in real time inside the Rate
                Limiter Lab.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold transition-colors shadow-2xs"
            >
              <span>Open Live Simulator</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
