"use client";

import React from "react";
import {
  ActivePacket,
  LogTimestampEntry,
  Scenario,
  UserProfile,
  formatWindowDuration,
} from "./types";

interface SlidingWindowCanvasProps {
  scenario: Scenario;
  user: UserProfile;
  entries: readonly LogTimestampEntry[];
  accepted: number;
  blocked: number;
  retryUntil: number;
  now: number;
  packets: readonly ActivePacket[];
  cost: number;
  onCostChange: (cost: number) => void;
  isAutoSending: boolean;
  onToggleAutoSend: () => void;
  onSendOne: () => void;
  onBurst: (count: number) => void;
  onClearLog: () => void;
}

function cubicBezierPoint(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number }
) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

export function SlidingWindowCanvas({
  scenario,
  user,
  entries,
  accepted,
  blocked,
  retryUntil,
  now,
  packets,
  cost,
  onCostChange,
  isAutoSending,
  onToggleAutoSend,
  onSendOne,
  onBurst,
  onClearLog,
}: SlidingWindowCanvasProps) {
  const activeEntries = entries.filter((e) => e.expiresAt > now);
  const activeCount = activeEntries.length;
  const remainingSlots = Math.max(0, scenario.limit - activeCount);
  const isFull = activeCount >= scenario.limit;
  const isNearFull = !isFull && activeCount >= Math.ceil(scenario.limit * 0.8);

  const nextPruneMs =
    activeEntries.length > 0
      ? Math.max(0, Math.min(...activeEntries.map((e) => e.expiresAt)) - now)
      : 0;
  const nextPruneSec = (nextPruneMs / 1000).toFixed(1);

  const windowLabel = formatWindowDuration(scenario.windowMs);

  // Packet animation timelines (560ms total: 0..220ms incoming, 220..560ms outgoing)
  const incomingPackets = packets.filter((p) => {
    const age = now - p.createdAt;
    return age >= 0 && age <= 240;
  });
  const outgoingPackets = packets.filter((p) => {
    const age = now - p.createdAt;
    return age > 200 && age <= 580;
  });

  const hasRecentAllowed = packets.some(
    (p) => p.allowed && now - p.createdAt >= 200 && now - p.createdAt <= 650
  );
  const hasRecentBlocked = packets.some(
    (p) => !p.allowed && now - p.createdAt >= 200 && now - p.createdAt <= 650
  );

  // Capacity badge styling
  let statusBadgeText = `Ready (0/${scenario.limit})`;
  let statusBadgeClass =
    "bg-emerald-50 text-emerald-700 border-emerald-200/80";
  if (isFull) {
    statusBadgeText = `Full (${activeCount}/${scenario.limit})`;
    statusBadgeClass = "bg-rose-50 text-rose-700 border-rose-200/80";
  } else if (isNearFull) {
    statusBadgeText = `${remainingSlots} left (${activeCount}/${scenario.limit})`;
    statusBadgeClass = "bg-amber-50 text-amber-700 border-amber-200/80";
  } else if (activeCount > 0) {
    statusBadgeText = `${remainingSlots} left (${activeCount}/${scenario.limit})`;
  }

  // Slot grid columns
  const gridColsClass = scenario.limit <= 3 ? "grid-cols-3" : "grid-cols-5";

  const slotHeightClass = scenario.limit >= 20 ? "h-6 text-[9px]" : "h-8 text-[10px]";

  // Sort oldest-first so slot indices correspond to prune order
  const sortedEntries = [...activeEntries].sort(
    (a, b) => a.recordedAt - b.recordedAt
  );

  return (
    <section className="lg:flex-1 lg:min-h-0 overflow-hidden bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col">
      {/* Header Row */}
      <div className="px-4 sm:px-6 pt-4 pb-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h2 className="text-sm font-semibold text-slate-900">
            Live Simulation
          </h2>
          <p className="text-xs text-slate-500">
            Watch requests travel from{" "}
            <span className={`font-semibold ${user.nameTextClass}`}>
              {user.name}
            </span>{" "}
            through the sliding window log
          </p>
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border tabular-nums shrink-0 ${statusBadgeClass}`}
        >
          {statusBadgeText}
        </span>
      </div>

      {/* Main Visual Diagram */}
      <div className="px-3.5 sm:px-5 py-5 lg:py-4 flex-1 lg:min-h-0 flex flex-col lg:flex-row items-center justify-center gap-3 lg:gap-2 overflow-hidden">
        {/* 1. User Source Node */}
        <div className="flex flex-row lg:flex-col items-center gap-3 lg:gap-0 shrink-0">
          <div
            className={`w-12 h-12 lg:w-14 lg:h-14 xl:w-16 xl:h-16 rounded-2xl border-2 flex items-center justify-center text-lg lg:text-xl font-bold shadow-2xs transition-transform duration-150 ${
              user.nodeBgClass
            } ${user.nodeBorderClass} ${user.nodeTextClass} ${
              incomingPackets.length > 0 ? "scale-105" : "scale-100"
            }`}
          >
            {user.initial}
          </div>
          <div className="lg:mt-2.5 lg:text-center">
            <div className="text-sm font-semibold text-slate-900">
              {user.name}
            </div>
            <div className="text-[11px] text-slate-400">Sends requests</div>
          </div>
        </div>

        {/* 2. Left Dashed Connector */}
        <div className="relative h-6 lg:w-16 xl:w-24 lg:h-12 flex items-center justify-center shrink-0">
          <svg
            className="w-full h-8 hidden lg:block"
            viewBox="0 0 100 32"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="4"
              y1="16"
              x2="96"
              y2="16"
              stroke="#cbd5e1"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
            {incomingPackets.map((pkt) => {
              const progress = Math.max(
                0,
                Math.min(1, (now - pkt.createdAt) / 220)
              );
              const cx = 6 + progress * 88;
              return (
                <circle
                  key={pkt.id}
                  cx={cx}
                  cy="16"
                  r="4.5"
                  fill={pkt.allowed ? "#4f46e5" : "#e11d48"}
                />
              );
            })}
          </svg>
          <div className="lg:hidden h-6 border-l-2 border-dashed border-slate-300" />
        </div>

        {/* 3. Center Hero: Sliding Window Log Vessel */}
        <div className="w-full max-w-[340px] lg:w-auto flex flex-col items-center shrink-0">
          {/* Top Floating Pill */}
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-200/90 px-3 py-1 text-xs text-slate-600 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>
              Window:{" "}
              <strong className="font-semibold text-slate-800">
                {windowLabel}
              </strong>{" "}
              · Auto-prunes expired
            </span>
          </div>

          {/* Vessel Box */}
          <div
            className={`w-full lg:w-[270px] xl:w-[305px] rounded-2xl border-2 bg-gradient-to-b from-slate-50/70 to-white p-3 lg:p-3.5 shadow-inner transition-colors ${
              hasRecentBlocked
                ? "border-rose-300"
                : hasRecentAllowed
                ? "border-emerald-300"
                : "border-slate-200/90"
            }`}
          >
            {/* Rolling Time Track */}
            <div className="mb-3">
              <div className="flex items-center justify-between text-[10px] mb-1 px-0.5">
                <span className="font-mono text-slate-400">
                  -{windowLabel} (Prune)
                </span>
                <span className="text-slate-400">← ages out</span>
                <span className="font-mono font-semibold text-indigo-600">
                  Now
                </span>
              </div>

              <div className="relative h-9 rounded-xl bg-slate-100/80 border border-slate-200/80 overflow-hidden">
                {/* Prune edge highlight */}
                <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-rose-100/70 to-transparent border-r border-dashed border-rose-300/70" />
                {/* Subtle grid ticks */}
                <div className="absolute inset-y-0 left-1/4 w-px bg-slate-200/60" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-slate-200/60" />
                <div className="absolute inset-y-0 left-3/4 w-px bg-slate-200/60" />

                {activeEntries.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] text-slate-400">
                    No active timestamps
                  </div>
                ) : (
                  activeEntries.map((entry) => {
                    const ratio = Math.max(
                      0,
                      Math.min(1, (entry.expiresAt - now) / scenario.windowMs)
                    );
                    const leftPct = ratio * 92 + 4;
                    return (
                      <span
                        key={entry.id}
                        style={{ left: `${leftPct}%` }}
                        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full bg-indigo-500 border border-white shadow-2xs"
                        title={`Expires in ${(
                          Math.max(0, entry.expiresAt - now) / 1000
                        ).toFixed(1)}s`}
                      />
                    );
                  })
                )}
              </div>
            </div>

            {/* Capacity Slot Grid */}
            <div className={`grid ${gridColsClass} gap-1.5`}>
              {Array.from({ length: scenario.limit }).map((_, idx) => {
                const entry = sortedEntries[idx];
                if (entry) {
                  const ttlSec = Math.max(
                    0,
                    (entry.expiresAt - now) / 1000
                  ).toFixed(1);
                  return (
                    <div
                      key={entry.id}
                      className={`${slotHeightClass} rounded-lg bg-amber-400/95 border border-amber-500/40 text-amber-950 font-mono font-semibold flex items-center justify-center shadow-2xs tabular-nums`}
                      title={`Logged timestamp · prunes in ${ttlSec}s`}
                    >
                      {ttlSec}s
                    </div>
                  );
                }
                return (
                  <div
                    key={`empty-${idx}`}
                    className={`${slotHeightClass} rounded-lg bg-slate-100/70 border border-dashed border-slate-200/90 flex items-center justify-center`}
                  />
                );
              })}
            </div>
          </div>

          {/* Bottom Capacity Counter */}
          <div className="mt-3 text-center">
            <div className="text-sm tabular-nums text-slate-600">
              <strong className="font-bold text-slate-900">{activeCount}</strong>{" "}
              / {scenario.limit} logged
            </div>
            <div
              className={`text-xs mt-0.5 tabular-nums ${
                isFull ? "text-rose-600 font-medium" : "text-slate-400"
              }`}
            >
              {activeCount === 0
                ? `Ready for up to ${scenario.limit} requests`
                : isFull
                ? `Window full · next slot opens in ${nextPruneSec}s`
                : `${remainingSlots} slots left · next prune in ${nextPruneSec}s`}
            </div>
          </div>
        </div>

        {/* 4. Right Branching SVG Curves */}
        <div className="hidden lg:flex w-[80px] xl:w-[110px] h-[220px] items-center justify-center shrink-0">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 110 220"
            fill="none"
            aria-hidden="true"
          >
            {/* Allowed top curve */}
            <path
              d="M 2 102 C 44 102, 58 46, 108 46"
              stroke={hasRecentAllowed ? "#10b981" : "#bbf7d0"}
              strokeWidth={hasRecentAllowed ? "3" : "2.25"}
              strokeLinecap="round"
            />
            {/* Blocked bottom curve */}
            <path
              d="M 2 118 C 44 118, 58 174, 108 174"
              stroke={hasRecentBlocked ? "#e11d48" : "#fecdd3"}
              strokeWidth={hasRecentBlocked ? "3" : "2.25"}
              strokeLinecap="round"
            />

            {/* Animated outgoing packets */}
            {outgoingPackets.map((pkt) => {
              const t = Math.max(
                0,
                Math.min(1, (now - pkt.createdAt - 200) / 340)
              );
              const pt = pkt.allowed
                ? cubicBezierPoint(
                    t,
                    { x: 2, y: 102 },
                    { x: 44, y: 102 },
                    { x: 58, y: 46 },
                    { x: 108, y: 46 }
                  )
                : cubicBezierPoint(
                    t,
                    { x: 2, y: 118 },
                    { x: 44, y: 118 },
                    { x: 58, y: 174 },
                    { x: 108, y: 174 }
                  );
              return (
                <circle
                  key={pkt.id}
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  fill={pkt.allowed ? "#10b981" : "#e11d48"}
                />
              );
            })}
          </svg>
        </div>

        <div className="lg:hidden h-4 border-l-2 border-dashed border-slate-300" />

        {/* 5. Outcome Cards (Allowed & Blocked) */}
        <div className="w-full max-w-[340px] grid grid-cols-2 gap-3 lg:flex lg:flex-col lg:w-[162px] xl:w-[180px] lg:gap-4 shrink-0">
          {/* Allowed Card */}
          <div
            className={`flex-1 rounded-2xl border bg-white p-4 shadow-2xs transition-all ${
              hasRecentAllowed
                ? "border-emerald-400 bg-emerald-50/30 animate-pulse-emerald"
                : "border-emerald-200/90"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-2xs">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span className="text-xl font-bold text-slate-900 tabular-nums">
                {accepted}
              </span>
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-900">
              Allowed
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Reaches API server
            </div>
          </div>

          {/* Blocked Card */}
          <div
            className={`flex-1 rounded-2xl border bg-white p-4 shadow-2xs transition-all ${
              hasRecentBlocked
                ? "border-rose-400 bg-rose-50/30 animate-pulse-rose"
                : "border-rose-200/90"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-lg bg-rose-500 text-white flex items-center justify-center shadow-2xs">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </span>
              <span className="text-xl font-bold text-slate-900 tabular-nums">
                {blocked}
              </span>
            </div>
            <div className="mt-3 text-sm font-semibold text-slate-900">
              Blocked
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
              {(() => {
                const liveRetryMs = retryUntil > now ? retryUntil - now : 0;
                return blocked > 0 && liveRetryMs > 0
                  ? `429 · Retry in ${(liveRetryMs / 1000).toFixed(1)}s`
                  : "429 · Window full";
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action Bar */}
      <div className="px-3.5 sm:px-5 py-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSendOne}
            className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl px-4 py-2 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            Send 1 Request
          </button>

          <button
            type="button"
            onClick={() => onBurst(5)}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
          >
            Burst 5
          </button>

          <button
            type="button"
            onClick={() => onBurst(20)}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
          >
            Burst 20
          </button>

          <button
            type="button"
            aria-pressed={isAutoSending}
            onClick={onToggleAutoSend}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
              isAutoSending
                ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100/70"
                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
            }`}
          >
            {isAutoSending && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            )}
            <span>{isAutoSending ? "Stop Auto-Send" : "Auto-Send (5/s)"}</span>
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">
              Cost
            </span>
            <div
              className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/70"
              role="group"
              aria-label="Request cost"
            >
              {[1, 2, 3].map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={cost === val}
                  onClick={() => onCostChange(val)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer tabular-nums ${
                    cost === val
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClearLog}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Clear Log
          </button>
        </div>
      </div>
    </section>
  );
}
