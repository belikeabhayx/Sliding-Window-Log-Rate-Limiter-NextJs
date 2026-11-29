"use client";

import React from "react";
import Link from "next/link";
import { EngineType, NavTab } from "./types";

interface HeaderBarProps {
  activeTab: NavTab;
  engine?: EngineType;
  onEngineChange?: (engine: EngineType) => void;
}

export function HeaderBar({
  activeTab,
  engine,
  onEngineChange,
}: HeaderBarProps) {
  const navLinkClass = (isActive: boolean) =>
    `px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap text-center ${
      isActive
        ? "bg-indigo-50 text-indigo-700 font-medium"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
    }`;

  return (
    <header className="border-b border-slate-200 bg-white shrink-0">
      <div className="h-14 px-3.5 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 lg:gap-6 min-w-0">
          <Link
            href="/"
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
          </Link>

          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            <Link
              href="/"
              aria-current={activeTab === "simulator" ? "page" : undefined}
              className={navLinkClass(activeTab === "simulator")}
            >
              Sliding Window Log
            </Link>

            <Link
              href="/how-it-works"
              aria-current={activeTab === "how-it-works" ? "page" : undefined}
              className={navLinkClass(activeTab === "how-it-works")}
            >
              How It Works
            </Link>

            <Link
              href="/about"
              aria-current={activeTab === "about" ? "page" : undefined}
              className={navLinkClass(activeTab === "about")}
            >
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {engine && onEngineChange ? (
            <div
              className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/70"
              role="group"
              aria-label="Storage engine"
            >
              <button
                type="button"
                aria-pressed={engine === "memory"}
                onClick={() => onEngineChange("memory")}
                className={`px-2 sm:px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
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
                className={`px-2 sm:px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  engine === "redis"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Redis
              </button>
            </div>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors shadow-2xs"
            >
              <span className="sm:hidden">Simulator</span>
              <span className="hidden sm:inline">Open Live Simulator</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}

          <span className="text-xs text-slate-400 hidden lg:inline">
            Interactive Visual Guide
          </span>
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <nav
        className="md:hidden grid grid-cols-3 gap-1 px-3 py-1.5 border-t border-slate-100 bg-slate-50/50"
        aria-label="Mobile navigation"
      >
        <Link
          href="/"
          aria-current={activeTab === "simulator" ? "page" : undefined}
          className={navLinkClass(activeTab === "simulator")}
        >
          <span className="sm:hidden">Simulator</span>
          <span className="hidden sm:inline">Sliding Window Log</span>
        </Link>

        <Link
          href="/how-it-works"
          aria-current={activeTab === "how-it-works" ? "page" : undefined}
          className={navLinkClass(activeTab === "how-it-works")}
        >
          How It Works
        </Link>

        <Link
          href="/about"
          aria-current={activeTab === "about" ? "page" : undefined}
          className={navLinkClass(activeTab === "about")}
        >
          About
        </Link>
      </nav>
    </header>
  );
}
