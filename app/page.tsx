"use client";

import React, { useState, useEffect, useRef } from "react";

interface EventLog {
  id: string;
  timestamp: number;
  cost: number;
  allowed: boolean;
  remaining: number;
  latencyMs: number;
  engine: "memory" | "redis";
}

/**
 * Stateful dashboard tracking live logs, engine metrics, latency averages,
 * and presenting a working client execution console.
 */
export default function Dashboard() {
  const [limit, setLimit] = useState(10);
  const [windowMs, setWindowMs] = useState(5000);
  const [cost, setCost] = useState(1);
  const [engine, setEngine] = useState<"memory" | "redis">("memory");

  const [logs, setLogs] = useState<EventLog[]>([]);
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [latestLatency, setLatestLatency] = useState<number | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [rps, setRps] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // High-performance canvas-based request timeline drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;

      // 1. Fill base dark background
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, width, height);

      const now = Date.now();
      const viewDuration = 10000; // Show a 10s horizontal rolling window
      const timeToX = (time: number) => {
        const ratio = (time - (now - viewDuration)) / viewDuration;
        return ratio * width;
      };

      // 2. Draw glassmorphic emerald shading for the active sliding window log
      const windowXStart = timeToX(now - windowMs);
      const windowXEnd = timeToX(now);
      ctx.fillStyle = "rgba(16, 185, 129, 0.04)";
      ctx.fillRect(windowXStart, 0, windowXEnd - windowXStart, height);

      // 3. Draw sliding window boundary line
      ctx.strokeStyle = "rgba(16, 185, 129, 0.15)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(windowXStart, 0);
      ctx.lineTo(windowXStart, height);
      ctx.stroke();

      // 4. Draw horizontal baseline
      ctx.strokeStyle = "#27272a";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // 5. Draw rolling 1-second grid markers and relative labels
      ctx.fillStyle = "#71717a";
      ctx.font = "9px monospace";
      ctx.textAlign = "center";
      const startSec = Math.floor((now - viewDuration) / 1000) * 1000;
      for (let t = startSec; t <= now; t += 1000) {
        const x = timeToX(t);
        if (x >= 0 && x <= width) {
          ctx.strokeStyle = "#18181b";
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();

          const diffSec = Math.round((t - now) / 1000);
          ctx.fillText(`${diffSec}s`, x, height - 8);
        }
      }

      // 6. Draw request nodes with dynamic radius scaled by request cost
      logs.forEach((log) => {
        const x = timeToX(log.timestamp);
        if (x < 0 || x > width) return;

        ctx.beginPath();
        const radius = Math.min(12, 4 + log.cost * 1.5);
        ctx.arc(x, height / 2, radius, 0, 2 * Math.PI);
        if (log.allowed) {
          ctx.fillStyle = "#10b981"; // Emerald
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#10b981";
        } else {
          ctx.fillStyle = "#f43f5e"; // Rose
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#f43f5e";
        }
        ctx.fill();
        ctx.shadowBlur = 0; // Disable shadows immediately to preserve drawing pipeline performance
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [logs, windowMs]);

  // Dynamic calculation of RPS (active accepted requests inside the sliding window)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const activeInWindow = logs.filter(
        (log) => log.allowed && now - log.timestamp < windowMs
      );
      setRps(activeInWindow.length);
    }, 100);
    return () => clearInterval(interval);
  }, [logs, windowMs]);

  const [timeNow, setTimeNow] = useState(Date.now());

  // High-performance ticker to update timestamp ages smoothly at 60 FPS
  useEffect(() => {
    let frameId: number;
    const tick = () => {
      setTimeNow(Date.now());
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const activeTimestamps = logs
    .filter((log) => log.allowed && timeNow - log.timestamp < windowMs)
    .map((log) => {
      const age = timeNow - log.timestamp;
      const remaining = windowMs - age;
      const percentage = Math.max(0, Math.min(100, (remaining / windowMs) * 100));
      return {
        id: log.id,
        timestamp: log.timestamp,
        remaining,
        percentage,
      };
    });

  const [isRunningGenerator, setIsRunningGenerator] = useState(false);
  const [rpsTarget, setRpsTarget] = useState(5);

  const handleSendRef = useRef(handleSendRequest);
  useEffect(() => {
    handleSendRef.current = handleSendRequest;
  });

  // Automated load generator interval loop
  useEffect(() => {
    if (!isRunningGenerator) return;

    const intervalMs = 1000 / rpsTarget;
    const timer = setInterval(() => {
      handleSendRef.current();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunningGenerator, rpsTarget]);

  const handleSendRequest = async () => {
    setIsPending(true);
    const start = performance.now();

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: "dashboard-client",
          limit,
          windowMs,
          cost,
          engine,
        }),
      });

      const latency = Math.round(performance.now() - start);
      setLatestLatency(latency);

      const data = await res.json();

      const newLog: EventLog = {
        id: Math.random().toString(36).slice(2, 11),
        timestamp: Date.now(),
        cost,
        allowed: data.allowed ?? false,
        remaining: data.remaining ?? 0,
        latencyMs: latency,
        engine,
      };

      setLogs((prev) => [newLog, ...prev].slice(0, 50));

      if (data.allowed) {
        setAcceptedCount((c) => c + 1);
      } else {
        setRejectedCount((c) => c + 1);
      }
    } catch (err) {
      console.error("API error:", err);
    } finally {
      setIsPending(false);
    }
  };

  const handleResetState = () => {
    setLogs([]);
    setAcceptedCount(0);
    setRejectedCount(0);
    setLatestLatency(null);
  };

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
                    className={`rounded py-1 text-xs font-semibold transition-all cursor-pointer ${
                      engine === "memory"
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Memory
                  </button>
                  <button
                    onClick={() => setEngine("redis")}
                    className={`rounded py-1 text-xs font-semibold transition-all cursor-pointer ${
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

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-zinc-500 uppercase">Target Rate (RPS)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={rpsTarget}
                  onChange={(e) => setRpsTarget(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                  className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-mono text-zinc-200 focus:border-zinc-700 focus:outline-none"
                />
              </div>

              <button
                onClick={handleSendRequest}
                disabled={isPending}
                className="mt-1 w-full rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-200 py-1.5 text-xs font-semibold transition-all cursor-pointer border border-zinc-700"
              >
                {isPending ? "Sending..." : "Send Single Request"}
              </button>

              <button
                onClick={() => setIsRunningGenerator(!isRunningGenerator)}
                className={`w-full rounded py-2 text-xs font-semibold transition-all cursor-pointer ${
                  isRunningGenerator
                    ? "bg-rose-600 hover:bg-rose-500 text-zinc-50"
                    : "bg-emerald-600 hover:bg-emerald-500 text-zinc-50"
                }`}
              >
                {isRunningGenerator ? "Stop Auto-Traffic" : "Start Auto-Traffic"}
              </button>

              <button
                onClick={handleResetState}
                className="w-full rounded border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-300 py-1.5 text-xs font-semibold transition-all cursor-pointer"
              >
                Reset Engine State
              </button>
            </div>
          </section>
        </aside>

        {/* Right Observability Main Console */}
        <main className="flex-1 p-6 overflow-y-auto flex flex-col gap-6">
          {/* Top Row: Metrics Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Accepted Requests", val: acceptedCount },
              { label: "Rejected Requests", val: rejectedCount },
              { label: "Current Window RPS", val: rps },
              { label: "Engine Latency", val: latestLatency !== null ? `${latestLatency}ms` : "--" },
            ].map((metric, i) => (
              <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 flex flex-col gap-1">
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">{metric.label}</span>
                <span className="text-2xl font-semibold tracking-tight text-zinc-200 font-mono">{metric.val}</span>
              </div>
            ))}
          </section>

          {/* Middle Row: Visual Timeline and Sliding Window Inspector */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 flex flex-col gap-3 min-h-[300px]">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Live Request Timeline</h3>
              <div className="relative flex-1 min-h-0 w-full">
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full rounded-lg border border-zinc-800 bg-zinc-950"
                />
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 flex flex-col gap-3 h-[300px]">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Sliding Window Inspector</h3>
              <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1">
                {activeTimestamps.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-zinc-600 italic">
                    Sliding window log is empty.
                  </div>
                ) : (
                  activeTimestamps.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-1.5 rounded bg-zinc-950 p-2.5 border border-zinc-900 text-[10px] font-mono"
                    >
                      <div className="flex justify-between text-zinc-400">
                        <span>t+{item.timestamp % 100000}ms</span>
                        <span className="text-emerald-400">-{Math.round(item.remaining)}ms</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-900 rounded overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-75"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Bottom Row: Detailed Event Logs */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 flex flex-col gap-3 min-h-[200px]">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Live Event Logs</h3>
            <div className="flex flex-col gap-1 max-h-60 overflow-y-auto">
              {logs.length === 0 ? (
                <div className="flex h-20 items-center justify-center text-xs text-zinc-500">
                  No requests recorded yet. Click &apos;Send Request&apos; to generate traffic.
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="grid grid-cols-6 items-center border-b border-zinc-800/50 py-2 text-[11px] font-mono">
                    <div className="text-zinc-500">
                      {new Date(log.timestamp).toLocaleTimeString() +
                        "." +
                        String(log.timestamp % 1000).padStart(3, "0")}
                    </div>
                    <div className="text-zinc-300">cost: {log.cost}</div>
                    <div>
                      {log.allowed ? (
                        <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold text-emerald-400">
                          ALLOWED
                        </span>
                      ) : (
                        <span className="rounded bg-rose-500/10 px-2 py-0.5 text-[9px] font-bold text-rose-400">
                          BLOCKED
                        </span>
                      )}
                    </div>
                    <div className="text-zinc-300">rem: {log.remaining}</div>
                    <div className="text-zinc-400">{log.latencyMs}ms</div>
                    <div>
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] uppercase text-zinc-400">
                        {log.engine}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
