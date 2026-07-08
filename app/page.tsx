"use client";

import React, { useState } from "react";

/**
 * Developer dashboard offering configuration playgrounds and simulation buttons.
 * Leverages React client state to capture rate limit options and engine choices.
 */
export default function Dashboard() {
  const [limit, setLimit] = useState(10);
  const [windowMs, setWindowMs] = useState(5000);
  const [cost, setCost] = useState(1);
  const [engine, setEngine] = useState<"memory" | "redis">("memory");

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950 text-zinc-100 font-sans antialiased overflow-hidden">
      {/* 1. Header Navigation Bar */}
      <header className="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <h1 className="text-sm font-semibold tracking-wider uppercase text-zinc-200">
            Sliding Window Log Rate Limiter
          </h1>
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-mono text-zinc-400">
            v1.0.0
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
          <div>Engine: <span className="text-zinc-200 font-bold uppercase">{engine}</span></div>
          <div className="h-4 w-px bg-zinc-800" />
          <div>Status: <span className="text-emerald-400 font-bold">ACTIVE</span></div>
        </div>
      </header>

      {/* 2. Main Workspace Layout Grid */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Control Sidebar */}
        <aside className="w-80 border-r border-zinc-800 bg-zinc-900/20 p-6 overflow-y-auto flex flex-col gap-6">
          <section className="flex flex-col gap-4">
            <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Configuration Playground
            </h2>
            <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-zinc-500 uppercase">Engine</label>
                <div className="grid grid-cols-2 gap-1 rounded bg-zinc-950 p-0.5 border border-zinc-800">
                  <button
                    onClick={() => setEngine("memory")}
                    className={`rounded py-1 text-xs font-semibold transition-all ${
                      engine === "memory"
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Memory
                  </button>
                  <button
                    onClick={() => setEngine("redis")}
                    className={`rounded py-1 text-xs font-semibold transition-all ${
                      engine === "redis"
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Redis
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-zinc-500 uppercase">Limit (Requests)</label>
                <input
                  type="number"
                  min="1"
                  value={limit}
                  onChange={(e) => setLimit(Math.max(1, parseInt(e.target.value) || 1))}
                  className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-mono text-zinc-200 focus:border-zinc-700 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-zinc-500 uppercase">Window Size (ms)</label>
                <input
                  type="number"
                  min="100"
                  step="500"
                  value={windowMs}
                  onChange={(e) => setWindowMs(Math.max(100, parseInt(e.target.value) || 100))}
                  className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-mono text-zinc-200 focus:border-zinc-700 focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Traffic Simulation
            </h2>
            <div className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-zinc-500 uppercase">Request Cost</label>
                <input
                  type="number"
                  min="1"
                  value={cost}
                  onChange={(e) => setCost(Math.max(1, parseInt(e.target.value) || 1))}
                  className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-mono text-zinc-200 focus:border-zinc-700 focus:outline-none"
                />
              </div>

              <button className="mt-2 w-full rounded bg-emerald-600 hover:bg-emerald-500 text-zinc-50 py-2 text-xs font-semibold transition-all">
                Send Request
              </button>

              <button className="w-full rounded border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-300 py-1.5 text-xs font-semibold transition-all">
                Reset Engine State
              </button>
            </div>
          </section>
        </aside>

        {/* Right Observability Main Console */}
        <main className="flex-1 p-6 overflow-y-auto flex flex-col gap-6">
          {/* Top Row: Metrics Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["Accepted Requests", "Rejected Requests", "Current Window RPS", "Engine Latency"].map((metric, i) => (
              <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 flex flex-col gap-1">
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">{metric}</span>
                <span className="text-2xl font-semibold tracking-tight text-zinc-200 font-mono">--</span>
              </div>
            ))}
          </section>

          {/* Middle Row: Visual Timeline and Sliding Window Inspector */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 flex flex-col gap-3 min-h-[300px]">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Live Request Timeline</h3>
              <div className="flex-1 rounded-lg border border-dashed border-zinc-800 flex items-center justify-center text-zinc-500 text-xs">
                Timeline Canvas Loader
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 flex flex-col gap-3">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Sliding Window Inspector</h3>
              <div className="flex-1 rounded-lg border border-dashed border-zinc-800 flex items-center justify-center text-zinc-500 text-xs">
                Log Inspector Grid
              </div>
            </div>
          </section>

          {/* Bottom Row: Detailed Event Logs */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 flex flex-col gap-3 min-h-[200px]">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Live Event Logs</h3>
            <div className="flex-1 rounded-lg border border-dashed border-zinc-800 flex items-center justify-center text-zinc-500 text-xs">
              Telemetry Table Loader
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
