"use client";

import React from "react";
import { EngineType, ExplanationState, RequestRecord } from "./types";

interface ActivitySidebarProps {
  explanation: ExplanationState;
  accepted: number;
  blocked: number;
  recentRequests: readonly RequestRecord[];
  engine: EngineType;
}

function formatTime(ts: number): string {
  const date = new Date(ts);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  const ms = String(ts % 1000).padStart(3, "0");
  return `${hh}:${mm}:${ss}.${ms}`;
}

export function ActivitySidebar({
  explanation,
  accepted,
  blocked,
  recentRequests,
  engine,
}: ActivitySidebarProps) {
  const total = accepted + blocked;
  const allowedPct = total > 0 ? (accepted / total) * 100 : 0;
  const blockedPct = total > 0 ? (blocked / total) * 100 : 0;

  const boxToneClass =
    explanation.tone === "allowed"
      ? "bg-emerald-50/60 border-emerald-200/70 text-slate-700"
      : explanation.tone === "blocked"
      ? "bg-rose-50/60 border-rose-200/70 text-slate-700"
      : explanation.tone === "info"
      ? "bg-indigo-50/50 border-indigo-200/70 text-slate-700"
      : "bg-slate-50 border-slate-200/70 text-slate-600";

  return (
    <aside className="w-full lg:w-[320px] xl:w-[360px] lg:h-full lg:min-h-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col shrink-0 lg:overflow-hidden">
      {/* Top: What Happened */}
      <div className="p-4 sm:p-5 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            WHAT HAPPENED?
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
        </div>

        <div
          className={`mt-3 rounded-xl border p-3.5 text-xs leading-relaxed transition-colors ${boxToneClass}`}
        >
          {explanation.title && (
            <div className="font-semibold text-slate-900 mb-1">
              {explanation.title}
            </div>
          )}
          <p>{explanation.text}</p>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span className="text-emerald-600">{accepted} Allowed</span>
            <span className="text-rose-600">{blocked} Blocked</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
            {total > 0 && (
              <>
                <div
                  className="h-full bg-emerald-500 transition-all duration-200"
                  style={{ width: `${allowedPct}%` }}
                />
                <div
                  className="h-full bg-rose-500 transition-all duration-200"
                  style={{ width: `${blockedPct}%` }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom: Recent Requests */}
      <div className="flex-1 min-h-0 flex flex-col p-4 sm:p-5 overflow-hidden">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-700">
            Recent Requests{" "}
            <span className="font-normal text-slate-400 tabular-nums">
              ({recentRequests.length})
            </span>
          </h3>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono uppercase text-slate-500">
            {engine}
          </span>
        </div>

        {recentRequests.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-10">
            <div className="text-xs font-semibold text-slate-500">
              No requests yet
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-[210px] leading-relaxed">
              Every request you send will show up here in real time.
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 max-h-[340px] lg:max-h-none overflow-y-auto lg:overflow-hidden mt-3 space-y-2">
            {recentRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                      req.allowed
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {req.allowed ? (
                      <svg
                        className="w-3 h-3"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg
                        className="w-3 h-3"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs font-semibold ${
                          req.allowed ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {req.status} {req.allowed ? "Allowed" : "Blocked"}
                      </span>
                      {req.cost > 1 && (
                        <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                          ×{req.cost}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums truncate">
                      {req.allowed
                        ? `${req.remaining} left · ${req.latencyMs}ms`
                        : `Retry in ${(req.retryAfterMs / 1000).toFixed(1)}s · ${
                            req.latencyMs
                          }ms`}
                    </div>
                  </div>
                </div>

                <span className="font-mono text-[10px] text-slate-400 tabular-nums shrink-0">
                  {formatTime(req.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
