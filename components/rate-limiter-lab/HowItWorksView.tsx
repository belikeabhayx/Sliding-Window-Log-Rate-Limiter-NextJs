"use client";

import React from "react";

interface HowItWorksViewProps {
  onBackToSim: () => void;
}

export function HowItWorksView({ onBackToSim }: HowItWorksViewProps) {
  const steps = [
    {
      num: "01",
      title: "Prune stale timestamps",
      desc: "When a request arrives at time now, every logged timestamp older than or equal to (now - windowMs) is discarded from the user's log.",
      code: "const boundary = now - windowMs; active = timestamps.filter(t => t > boundary);",
    },
    {
      num: "02",
      title: "Evaluate capacity with cost",
      desc: "The limiter checks whether the remaining active count plus the incoming request's cost fits within the configured limit.",
      code: "const allowed = active.length + cost <= config.limit;",
    },
    {
      num: "03",
      title: "Append exact timestamps on allow",
      desc: "If allowed, cost timestamp entries equal to now are appended to the log so weighted requests consume proportional window capacity.",
      code: "if (allowed) nextTimestamps = [...active, ...Array(cost).fill(now)];",
    },
    {
      num: "04",
      title: "Compute exact Retry-After on block",
      desc: "If blocked, the limiter finds the oldest timestamp that must expire to free enough slots and returns exact millisecond wait time.",
      code: "retryAfterMs = Math.max(0, targetTimestamp + windowMs - now);",
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              Algorithm Deep Dive
            </span>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
              How the Sliding Window Log Works
            </h1>
            <p className="mt-1 text-xs text-slate-500 max-w-2xl">
              Unlike fixed-window counters that reset on clock boundaries, a
              Sliding Window Log tracks exact request timestamps for strict,
              burst-proof rate enforcement.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToSim}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
          >
            Back to Live Simulation
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {steps.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {step.num}
                </span>
                <h2 className="text-sm font-semibold text-slate-900">
                  {step.title}
                </h2>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {step.desc}
              </p>
              <code className="mt-auto block rounded-lg bg-white border border-slate-200/80 px-2.5 py-2 text-[11px] font-mono text-slate-700 overflow-x-auto">
                {step.code}
              </code>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
            <h3 className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              Why choose Sliding Window Log?
            </h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Fixed windows suffer from the boundary spike problem: a user can
              send a full limit at 00:59 and another full limit at 01:00,
              doubling throughput across the boundary. Sliding Window Log
              guarantees no rolling window of size{" "}
              <code className="font-mono text-slate-800">windowMs</code> ever
              exceeds <code className="font-mono text-slate-800">limit</code>.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4">
            <h3 className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
              Trade-off to keep in mind
            </h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Because every allowed timestamp is stored until it expires, memory
              scales as <code className="font-mono text-slate-800">O(limit)</code>{" "}
              per active key. Both storage adapters in this project prune stale
              keys automatically via Map garbage collection or Redis{" "}
              <code className="font-mono text-slate-800">EXPIRE</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
