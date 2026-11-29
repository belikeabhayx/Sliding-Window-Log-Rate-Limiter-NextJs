"use client";

import React from "react";

interface AboutViewProps {
  onBackToSim: () => void;
}

export function AboutView({ onBackToSim }: AboutViewProps) {
  const modules = [
    {
      name: "Functional Core",
      path: "lib/rate-limiter/core/sliding-log.ts",
      summary:
        "Pure, side-effect-free SlidingLog.prune and SlidingLog.evaluate state transitions with exact Retry-After math.",
    },
    {
      name: "Imperative Shell",
      path: "lib/rate-limiter/core/limiter.ts",
      summary:
        "SlidingWindowRateLimiter validates inputs, brands keys/timestamps, coordinates storage updates, and supports failOpen.",
    },
    {
      name: "Memory & Redis Storage",
      path: "lib/rate-limiter/storage/",
      summary:
        "MemoryStorage uses an in-memory Map with GC; RedisStorage runs an atomic Lua script (ZREMRANGEBYSCORE, ZCARD, ZADD, EXPIRE).",
    },
    {
      name: "HTTP API Route",
      path: "app/api/check/route.ts",
      summary:
        "Exposes POST /api/check (200 / 429 with X-RateLimit-* and Retry-After headers) and DELETE /api/check to reset a key.",
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              Project Architecture
            </span>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
              About This Rate Limiter
            </h1>
            <p className="mt-1 text-xs text-slate-500 max-w-2xl">
              Every button in the Live Simulation sends real HTTP requests to{" "}
              <code className="font-mono text-slate-700">/api/check</code>{" "}
              backed by this repository&apos;s Sliding Window Log engine.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToSim}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
          >
            Try it in the Lab
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {modules.map((mod) => (
            <div
              key={mod.name}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
            >
              <div className="text-sm font-semibold text-slate-900">
                {mod.name}
              </div>
              <div className="mt-1 font-mono text-[11px] text-indigo-600">
                {mod.path}
              </div>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {mod.summary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
