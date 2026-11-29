"use client";

import React from "react";

interface GuidedStepsRowProps {
  onSendOne: () => void;
  onBurst20: () => void;
  onSwitchToBob: () => void;
}

export function GuidedStepsRow({
  onSendOne,
  onBurst20,
  onSwitchToBob,
}: GuidedStepsRowProps) {
  const steps = [
    {
      num: "1",
      title: "Log a timestamp",
      body: "Click Send 1 Request to append a timestamp and watch it glide across the sliding window.",
      onClick: onSendOne,
    },
    {
      num: "2",
      title: "Saturate the window",
      body: "Click Burst 20 to fill the log, trigger 429 Blocked, and see slots reopen as old logs prune.",
      onClick: onBurst20,
    },
    {
      num: "3",
      title: "Try another user",
      body: "Switch to Bob — his sliding window log is tracked under a completely separate key.",
      onClick: onSwitchToBob,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5 shrink-0">
      {steps.map((step) => (
        <button
          key={step.num}
          type="button"
          onClick={step.onClick}
          className="text-left bg-white rounded-xl border border-slate-200/80 p-3 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex items-start gap-3 cursor-pointer"
        >
          <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
            {step.num}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900">
              {step.title}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
              {step.body}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
