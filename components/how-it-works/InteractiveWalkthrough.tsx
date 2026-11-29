"use client";

import React, { useState } from "react";

interface TraceStep {
  readonly step: number;
  readonly nowSec: number;
  readonly boundarySec: number;
  readonly incomingLabel: string;
  readonly pruned: readonly number[];
  readonly activeBefore: readonly number[];
  readonly activeAfter: readonly number[];
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSec: number;
  readonly headline: string;
  readonly explanation: string;
}

const TRACE_STEPS: readonly TraceStep[] = [
  {
    step: 1,
    nowSec: 1.0,
    boundarySec: -4.0,
    incomingLabel: "Request #1 arrives at t = 1.0s",
    pruned: [],
    activeBefore: [],
    activeAfter: [1.0],
    allowed: true,
    remaining: 2,
    retryAfterSec: 0,
    headline: "Log is empty -> Allowed (200)",
    explanation:
      "The log starts empty. Because 0 + 1 <= 3, we accept the request and record timestamp 1.0s. Two slots remain.",
  },
  {
    step: 2,
    nowSec: 2.0,
    boundarySec: -3.0,
    incomingLabel: "Request #2 arrives at t = 2.0s",
    pruned: [],
    activeBefore: [1.0],
    activeAfter: [1.0, 2.0],
    allowed: true,
    remaining: 1,
    retryAfterSec: 0,
    headline: "1 active entry < 3 -> Allowed (200)",
    explanation:
      "We check if 1.0s is older than boundary (-3.0s). It is still inside the 5s window, so count is 1. Adding 1 fits (1 + 1 <= 3).",
  },
  {
    step: 3,
    nowSec: 3.5,
    boundarySec: -1.5,
    incomingLabel: "Request #3 arrives at t = 3.5s",
    pruned: [],
    activeBefore: [1.0, 2.0],
    activeAfter: [1.0, 2.0, 3.5],
    allowed: true,
    remaining: 0,
    retryAfterSec: 0,
    headline: "Log reaches capacity (3/3) -> Allowed (200)",
    explanation:
      "Both 1.0s and 2.0s are still active. We append 3.5s, bringing the log to 3/3. Remaining is now 0.",
  },
  {
    step: 4,
    nowSec: 4.2,
    boundarySec: -0.8,
    incomingLabel: "Request #4 arrives at t = 4.2s",
    pruned: [],
    activeBefore: [1.0, 2.0, 3.5],
    activeAfter: [1.0, 2.0, 3.5],
    allowed: false,
    remaining: 0,
    retryAfterSec: 1.8,
    headline: "Window is full (3/3) -> Blocked (429)",
    explanation:
      "All 3 timestamps are > -0.8s, so nothing prunes. 3 + 1 > 3, so we reject WITHOUT adding 4.2s. The oldest entry (1.0s) expires at 6.0s -> Retry-After = 6.0 - 4.2 = 1.8s.",
  },
  {
    step: 5,
    nowSec: 6.2,
    boundarySec: 1.2,
    incomingLabel: "Request #5 arrives at t = 6.2s",
    pruned: [1.0],
    activeBefore: [2.0, 3.5],
    activeAfter: [2.0, 3.5, 6.2],
    allowed: true,
    remaining: 0,
    retryAfterSec: 0,
    headline: "1.0s pruned! Slot reopened -> Allowed (200)",
    explanation:
      "Boundary is now 6.2 - 5.0 = 1.2s. Timestamp 1.0s <= 1.2s, so it is pruned first! Only [2.0s, 3.5s] remain (2 < 3), so 6.2s is accepted.",
  },
];

export function InteractiveWalkthrough() {
  const [stepIdx, setStepIdx] = useState(0);
  const current = TRACE_STEPS[stepIdx];
  const windowSec = 5.0;

  // Timeline renders from t = 0.0s to t = 7.0s, clamped inside [8%, 92%] on narrow screens
  const maxAxisSec = 7.0;
  const toPct = (sec: number) =>
    Math.max(8, Math.min(92, (sec / maxAxisSec) * 84 + 8));

  const windowLeftPct = toPct(Math.max(0, current.boundarySec));
  const windowRightPct = toPct(current.nowSec);

  return (
    <div className="w-full min-w-0 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-2xs">
      {/* Header & Step Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
            Interactive Trace · limit = 3, window = 5.0s
          </span>
          <h3 className="text-base font-semibold text-slate-900 mt-0.5">
            {current.incomingLabel}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TRACE_STEPS.map((s, i) => (
            <button
              key={s.step}
              type="button"
              aria-pressed={i === stepIdx}
              onClick={() => setStepIdx(i)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                i === stepIdx
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
              }`}
            >
              Step {s.step}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Rolling Window Track */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] font-mono text-slate-400 mb-1.5">
          <span>t = 0.0s</span>
          <span>
            Active Window: [{Math.max(0, current.boundarySec).toFixed(1)}s,{" "}
            {current.nowSec.toFixed(1)}s]
          </span>
          <span>t = 7.0s</span>
        </div>

        <div className="relative h-16 rounded-xl bg-slate-100/80 border border-slate-200/80 overflow-hidden">
          {/* Active sliding window highlight */}
          <div
            style={{
              left: `${windowLeftPct}%`,
              width: `${Math.max(2, windowRightPct - windowLeftPct)}%`,
            }}
            className="absolute inset-y-0 bg-indigo-500/10 border-x-2 border-indigo-400/70 transition-all duration-300"
          />

          {/* Pruned timestamps */}
          {current.pruned.map((t) => (
            <div
              key={`pruned-${t}`}
              style={{ left: `${toPct(t)}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              <span className="px-1.5 sm:px-2 py-0.5 whitespace-nowrap rounded-md bg-rose-100 border border-rose-300 text-rose-700 font-mono text-[10px] font-semibold line-through">
                {t.toFixed(1)}s
              </span>
              <span className="text-[9px] text-rose-600 font-medium mt-0.5">
                pruned
              </span>
            </div>
          ))}

          {/* Active timestamps */}
          {current.activeAfter.map((t) => {
            const isNewest = t === current.nowSec && current.allowed;
            return (
              <div
                key={`active-${t}`}
                style={{ left: `${toPct(t)}%` }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300"
              >
                <span
                  className={`px-1.5 sm:px-2 py-0.5 whitespace-nowrap rounded-md font-mono text-[10px] font-semibold shadow-2xs border ${
                    isNewest
                      ? "bg-emerald-500 border-emerald-600 text-white"
                      : "bg-amber-400/95 border-amber-500/50 text-amber-950"
                  }`}
                >
                  {t.toFixed(1)}s
                </span>
              </div>
            );
          })}

          {/* Blocked incoming marker */}
          {!current.allowed && (
            <div
              style={{ left: `${toPct(current.nowSec)}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              <span className="px-1.5 sm:px-2 py-0.5 whitespace-nowrap rounded-md bg-rose-600 text-white font-mono text-[10px] font-semibold shadow-2xs">
                {current.nowSec.toFixed(1)}s ✕
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Live Variables Inspector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
        <div className="min-w-0 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            now / boundary
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-slate-800 break-words">
            {current.nowSec.toFixed(1)}s / {(current.nowSec - windowSec).toFixed(1)}s
          </div>
        </div>

        <div className="min-w-0 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Log After
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-slate-800 break-words">
            [{current.activeAfter.map((t) => `${t.toFixed(1)}s`).join(", ")}]
          </div>
        </div>

        <div className="min-w-0 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Decision
          </div>
          <div
            className={`mt-1 text-xs font-bold ${
              current.allowed ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {current.allowed ? "200 Allowed" : "429 Blocked"}
          </div>
        </div>

        <div className="min-w-0 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {current.allowed ? "Remaining" : "Retry-After"}
          </div>
          <div className="mt-1 font-mono text-xs font-semibold text-slate-800">
            {current.allowed
              ? `${current.remaining} / 3`
              : `${current.retryAfterSec.toFixed(1)}s`}
          </div>
        </div>
      </div>

      {/* Explanation & Prev/Next */}
      <div
        className={`mt-4 rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          current.allowed
            ? "bg-emerald-50/50 border-emerald-200/80"
            : "bg-rose-50/50 border-rose-200/80"
        }`}
      >
        <div>
          <div className="text-xs font-semibold text-slate-900">
            {current.headline}
          </div>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
            {current.explanation}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={stepIdx === TRACE_STEPS.length - 1}
            onClick={() =>
              setStepIdx((i) => Math.min(TRACE_STEPS.length - 1, i + 1))
            }
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Next Step
          </button>
        </div>
      </div>
    </div>
  );
}
