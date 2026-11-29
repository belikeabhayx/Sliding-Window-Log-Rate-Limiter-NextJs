"use client";

import React from "react";
import { EngineType, NavTab } from "./types";

interface HeaderBarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  engine: EngineType;
  onEngineChange: (engine: EngineType) => void;
}

const NAV_ITEMS: readonly { id: NavTab; label: string }[] = [
  { id: "simulator", label: "Sliding Window Log" },
  { id: "how-it-works", label: "How It Works" },
  { id: "about", label: "About" },
];

export function HeaderBar({
  activeTab,
  onTabChange,
  engine,
  onEngineChange,
}: HeaderBarProps) {
  return (
    <header className="h-14 border-b border-slate-200 bg-white px-5 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-6 min-w-0">
        <button
          type="button"
          onClick={() => onTabChange("simulator")}
          className="flex items-center gap-2.5 cursor-pointer shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-2xs">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6h16" />
              <path d="M4 12h10" />
              <path d="M4 18h14" />
              <circle cx="18" cy="12" r="2" />
            </svg>
          </span>
          <span className="font-semibold text-slate-900 text-sm tracking-tight">
            Rate Limiter Lab
          </span>
        </button>

        <nav className="flex items-center gap-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onTabChange(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-medium"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <div
          className="hidden sm:flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/70"
          role="group"
          aria-label="Storage engine"
        >
          <button
            type="button"
            aria-pressed={engine === "memory"}
            onClick={() => onEngineChange("memory")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
              engine === "memory"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Memory
          </button>
          <button
            type="button"
            aria-pressed={engine === "redis"}
            onClick={() => onEngineChange("redis")}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
              engine === "redis"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Redis
          </button>
        </div>
        <span className="text-xs text-slate-400 hidden md:inline">
          Interactive Visual Guide
        </span>
      </div>
    </header>
  );
}
