"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AboutView } from "./AboutView";
import { ActivitySidebar } from "./ActivitySidebar";
import { GuidedStepsRow } from "./GuidedStepsRow";
import { HeaderBar } from "./HeaderBar";
import { HowItWorksView } from "./HowItWorksView";
import { ScenarioUserBar } from "./ScenarioUserBar";
import { SlidingWindowCanvas } from "./SlidingWindowCanvas";
import {
  ActivePacket,
  EngineType,
  LogTimestampEntry,
  NavTab,
  RequestRecord,
  SCENARIOS,
  Scenario,
  USERS,
  UserProfile,
  UserScenarioState,
  createInitialUserState,
  formatWindowDuration,
} from "./types";

function getIdentifier(scenarioId: string, userId: string): string {
  return `${scenarioId}:${userId}`;
}

function getStateKey(
  scenarioId: string,
  userId: string,
  engine: EngineType
): string {
  return `${engine}:${scenarioId}:${userId}`;
}

export function RateLimiterLab() {
  const [activeTab, setActiveTab] = useState<NavTab>("simulator");
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [userId, setUserId] = useState<string>(USERS[0].id);
  const [engine, setEngine] = useState<EngineType>("memory");
  const [cost, setCost] = useState<number>(1);
  const [isAutoSending, setIsAutoSending] = useState<boolean>(false);

  const [stateByKey, setStateByKey] = useState<
    Record<string, UserScenarioState>
  >({});
  const [packets, setPackets] = useState<ActivePacket[]>([]);
  // Initialize to 0 so SSR and initial client render match; updated via rAF & requests
  const [now, setNow] = useState<number>(0);

  const runVersionByKeyRef = useRef<Record<string, number>>({});
  const burstTimersRef = useRef<number[]>([]);
  const clearingKeysRef = useRef<Set<string>>(new Set());
  const hydratedKeysRef = useRef<Set<string>>(new Set());

  const activeScenario =
    SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const activeUser = USERS.find((u) => u.id === userId) ?? USERS[0];
  const currentIdentifier = getIdentifier(activeScenario.id, activeUser.id);
  const currentKey = getStateKey(activeScenario.id, activeUser.id, engine);
  const currentState =
    stateByKey[currentKey] ?? createInitialUserState(activeScenario);

  const activeStateKeyRef = useRef<string>(currentKey);
  useEffect(() => {
    activeStateKeyRef.current = currentKey;
  }, [currentKey]);

  const hasActiveEntries = Object.values(stateByKey).some((st) =>
    st.entries.some((e) => e.expiresAt > now)
  );
  const hasActiveRetry = Object.values(stateByKey).some(
    (st) => st.retryUntil > now
  );
  const hasActivePackets = packets.length > 0;

  // Smooth 60fps clock while timestamps, retry countdowns, or packets are active
  useEffect(() => {
    if (!hasActiveEntries && !hasActiveRetry && !hasActivePackets) return;

    let frameId = 0;
    const tick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      setPackets((prev) =>
        prev.some((p) => currentNow - p.createdAt > 650)
          ? prev.filter((p) => currentNow - p.createdAt <= 650)
          : prev
      );
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [hasActiveEntries, hasActiveRetry, hasActivePackets]);

  const clearScheduledBursts = useCallback(() => {
    burstTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    burstTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledBursts();
  }, [clearScheduledBursts]);

  // Hydrate active server timestamps on initial mount or when switching scenario/user/engine
  useEffect(() => {
    if (hydratedKeysRef.current.has(currentKey)) return;
    hydratedKeysRef.current.add(currentKey);

    const keyAtStart = currentKey;
    const versionAtStart = runVersionByKeyRef.current[keyAtStart] ?? 0;
    const windowMs = activeScenario.windowMs;
    const params = new URLSearchParams({
      identifier: currentIdentifier,
      windowMs: String(windowMs),
      engine,
    });

    let cancelled = false;
    fetch(`/api/check?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { entries?: unknown };
      })
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.entries)) return;
        if ((runVersionByKeyRef.current[keyAtStart] ?? 0) !== versionAtStart) {
          return;
        }
        const validRemaining = data.entries.filter(
          (val): val is number =>
            typeof val === "number" && Number.isFinite(val) && val > 0
        );
        if (validRemaining.length === 0) return;

        const nowMs = Date.now();
        setNow(nowMs);
        const hydratedEntries: LogTimestampEntry[] = validRemaining.map(
          (remMs, idx) => ({
            id: `hydrated-${nowMs}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
            recordedAt: nowMs - Math.max(0, windowMs - remMs),
            expiresAt: nowMs + remMs,
          })
        );

        setStateByKey((prev) => {
          const prevState = prev[keyAtStart] ?? createInitialUserState(activeScenario);
          if (prevState.entries.length > 0) return prev;
          return {
            ...prev,
            [keyAtStart]: {
              ...prevState,
              entries: hydratedEntries,
            },
          };
        });
      })
      .catch(() => {
        // Ignore silent hydration failures
      });

    return () => {
      cancelled = true;
    };
  }, [currentKey, currentIdentifier, activeScenario, engine]);

  const sendSingleRequest = useCallback(
    async (
      targetScenario: Scenario,
      targetUser: UserProfile,
      targetEngine: EngineType,
      targetCost: number
    ) => {
      const identifier = getIdentifier(targetScenario.id, targetUser.id);
      const key = getStateKey(targetScenario.id, targetUser.id, targetEngine);
      if (clearingKeysRef.current.has(key)) {
        return;
      }
      const versionAtStart = runVersionByKeyRef.current[key] ?? 0;
      const sentAt = Date.now();
      const start = performance.now();

      try {
        const res = await fetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier,
            limit: targetScenario.limit,
            windowMs: targetScenario.windowMs,
            cost: targetCost,
            engine: targetEngine,
          }),
        });

        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        const data: Record<string, unknown> = await res
          .json()
          .catch(() => ({}));

        // Ignore stale in-flight responses if Clear Log was clicked
        if ((runVersionByKeyRef.current[key] ?? 0) !== versionAtStart) {
          return;
        }

        if (res.status !== 200 && res.status !== 429) {
          const errMsg =
            typeof data.error === "string"
              ? data.error
              : "Unexpected server error while checking rate limit.";
          setStateByKey((prev) => {
            const prevState = prev[key] ?? createInitialUserState(targetScenario);
            return {
              ...prev,
              [key]: {
                ...prevState,
                explanation: {
                  title: `HTTP ${res.status} Error`,
                  text: errMsg,
                  tone: "blocked",
                },
              },
            };
          });
          return;
        }

        const recordedAt = Date.now();
        const estimatedEvalAt = Math.min(
          recordedAt,
          sentAt + Math.round(latencyMs / 2)
        );
        setNow(recordedAt);

        const allowed = Boolean(data.allowed);
        const remaining = typeof data.remaining === "number" ? data.remaining : 0;
        const retryAfterMs =
          typeof data.retryAfterMs === "number" ? data.retryAfterMs : 0;

        const packetId = `${recordedAt}-${Math.random().toString(36).slice(2, 8)}`;
        if (key === activeStateKeyRef.current) {
          setPackets((prev) => [
            ...prev.slice(-14),
            { id: packetId, allowed, createdAt: recordedAt },
          ]);
        }

        setStateByKey((prev) => {
          const prevState = prev[key] ?? createInitialUserState(targetScenario);
          const prunedEntries = prevState.entries.filter(
            (e) => e.expiresAt > recordedAt
          );

          const isLikelyFailOpen =
            targetEngine === "redis" &&
            allowed &&
            remaining === 0 &&
            targetScenario.limit > targetCost &&
            prunedEntries.length === 0;

          let nextEntries: readonly LogTimestampEntry[] = prunedEntries;
          if (allowed && !isLikelyFailOpen) {
            const additions: LogTimestampEntry[] = Array.from(
              { length: targetCost },
              (_, i) => ({
                id: `${estimatedEvalAt}-${i}-${Math.random().toString(36).slice(2, 7)}`,
                recordedAt: estimatedEvalAt,
                expiresAt: estimatedEvalAt + targetScenario.windowMs,
              })
            );
            nextEntries = [...prunedEntries, ...additions];
          }

          const record: RequestRecord = {
            id: `${recordedAt}-${Math.random().toString(36).slice(2, 8)}`,
            timestamp: recordedAt,
            userId: targetUser.id,
            userName: targetUser.name,
            allowed,
            status: res.status,
            cost: targetCost,
            remaining,
            limit: targetScenario.limit,
            retryAfterMs,
            latencyMs,
            engine: targetEngine,
          };

          let explanation = prevState.explanation;
          if (isLikelyFailOpen) {
            explanation = {
              title: "Redis Fail-Open Active",
              text: "No local Redis instance responded, so failOpen: true allowed the request to preserve availability. Switch to Memory engine for local enforcement.",
              tone: "info",
            };
          } else if (allowed) {
            const windowLabel = formatWindowDuration(targetScenario.windowMs);
            explanation = {
              title: `200 Allowed · ${targetUser.name}`,
              text: `Logged ${targetCost} timestamp${
                targetCost > 1 ? "s" : ""
              } in the ${windowLabel} sliding window. ${remaining} of ${
                targetScenario.limit
              } slots remaining.`,
              tone: "allowed",
            };
          } else {
            const retrySec = (retryAfterMs / 1000).toFixed(1);
            const capacityText =
              prunedEntries.length < targetScenario.limit
                ? `Not enough capacity for cost ${targetCost} (${prunedEntries.length}/${targetScenario.limit} used). Request rejected — next slot opens in ${retrySec}s.`
                : `Window is full (${prunedEntries.length}/${targetScenario.limit}). Request rejected without adding to the log — next slot opens in ${retrySec}s.`;
            explanation = {
              title: `429 Blocked · ${targetUser.name}`,
              text: capacityText,
              tone: "blocked",
            };
          }

          return {
            ...prev,
            [key]: {
              accepted: prevState.accepted + (allowed ? 1 : 0),
              blocked: prevState.blocked + (allowed ? 0 : 1),
              entries: nextEntries,
              recentRequests: [record, ...prevState.recentRequests].slice(0, 50),
              retryUntil: allowed ? 0 : estimatedEvalAt + retryAfterMs,
              explanation,
            },
          };
        });
      } catch (err) {
        const errMsg =
          err instanceof Error
            ? err.message
            : "Network error while contacting /api/check.";
        setStateByKey((prev) => {
          const prevState = prev[key] ?? createInitialUserState(targetScenario);
          return {
            ...prev,
            [key]: {
              ...prevState,
              explanation: {
                title: "Network Error",
                text: errMsg,
                tone: "blocked",
              },
            },
          };
        });
      }
    },
    []
  );

  // Auto-send loop (5 req/s = every 200ms)
  const latestSendRef = useRef<() => void>(() => {});
  useEffect(() => {
    latestSendRef.current = () => {
      void sendSingleRequest(activeScenario, activeUser, engine, cost);
    };
  }, [sendSingleRequest, activeScenario, activeUser, engine, cost]);

  useEffect(() => {
    if (!isAutoSending) return;
    const intervalId = window.setInterval(() => {
      latestSendRef.current();
    }, 200);
    return () => window.clearInterval(intervalId);
  }, [isAutoSending]);

  const handleBurst = useCallback(
    (count: number) => {
      const targetScenario = activeScenario;
      const targetUser = activeUser;
      const targetEngine = engine;
      const targetCost = cost;

      for (let i = 0; i < count; i++) {
        const timerId = window.setTimeout(() => {
          void sendSingleRequest(
            targetScenario,
            targetUser,
            targetEngine,
            targetCost
          );
        }, i * 35);
        burstTimersRef.current.push(timerId);
      }
    },
    [activeScenario, activeUser, engine, cost, sendSingleRequest]
  );

  const handleClearLog = useCallback(async () => {
    clearScheduledBursts();
    setIsAutoSending(false);
    const key = currentKey;
    runVersionByKeyRef.current[key] =
      (runVersionByKeyRef.current[key] ?? 0) + 1;

    setPackets([]);
    setStateByKey((prev) => ({
      ...prev,
      [key]: {
        ...createInitialUserState(activeScenario),
        explanation: {
          title: `Cleared ${activeUser.name}'s Log`,
          text: `Deleted all logged timestamps for ${activeUser.name} in ${activeScenario.name}. Ready for fresh requests.`,
          tone: "info",
        },
      },
    }));

    clearingKeysRef.current.add(key);
    try {
      const res = await fetch("/api/check", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: currentIdentifier, engine }),
      });
      if (!res.ok) {
        const body: Record<string, unknown> = await res.json().catch(() => ({}));
        const errMsg =
          typeof body.error === "string"
            ? body.error
            : `Failed to clear backend log (HTTP ${res.status}).`;
        setStateByKey((prev) => {
          const prevState = prev[key] ?? createInitialUserState(activeScenario);
          return {
            ...prev,
            [key]: {
              ...prevState,
              explanation: {
                title: "Clear Log Failed",
                text: errMsg,
                tone: "blocked",
              },
            },
          };
        });
      }
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Network error while clearing log.";
      setStateByKey((prev) => {
        const prevState = prev[key] ?? createInitialUserState(activeScenario);
        return {
          ...prev,
          [key]: {
            ...prevState,
            explanation: {
              title: "Clear Log Failed",
              text: errMsg,
              tone: "blocked",
            },
          },
        };
      });
    } finally {
      clearingKeysRef.current.delete(key);
    }
  }, [
    clearScheduledBursts,
    currentKey,
    currentIdentifier,
    activeScenario,
    activeUser.name,
    engine,
  ]);

  const handleSelectScenario = (nextScenarioId: string) => {
    if (nextScenarioId === scenarioId) return;
    clearScheduledBursts();
    setIsAutoSending(false);
    setPackets([]);
    setScenarioId(nextScenarioId);
  };

  const handleSelectUser = (nextUserId: string) => {
    if (nextUserId === userId) return;
    clearScheduledBursts();
    setPackets([]);
    setUserId(nextUserId);
  };

  const handleEngineChange = (nextEngine: EngineType) => {
    if (nextEngine === engine) return;
    clearScheduledBursts();
    setIsAutoSending(false);
    setPackets([]);
    setEngine(nextEngine);
  };

  const handleTabChange = (tab: NavTab) => {
    if (tab !== "simulator") {
      setIsAutoSending(false);
      clearScheduledBursts();
    }
    setActiveTab(tab);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <HeaderBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        engine={engine}
        onEngineChange={handleEngineChange}
      />

      {activeTab === "simulator" && (
        <>
          <ScenarioUserBar
            scenarios={SCENARIOS}
            activeScenarioId={activeScenario.id}
            onSelectScenario={handleSelectScenario}
            users={USERS}
            activeUserId={activeUser.id}
            onSelectUser={handleSelectUser}
          />

          <div className="flex-1 min-h-0 min-w-0 flex flex-row overflow-hidden">
            <main className="flex-1 min-h-0 min-w-0 p-4 flex flex-col gap-3.5 overflow-hidden">
              <SlidingWindowCanvas
                scenario={activeScenario}
                user={activeUser}
                entries={currentState.entries}
                accepted={currentState.accepted}
                blocked={currentState.blocked}
                retryUntil={currentState.retryUntil}
                now={now}
                packets={packets}
                cost={cost}
                onCostChange={setCost}
                isAutoSending={isAutoSending}
                onToggleAutoSend={() => setIsAutoSending((v) => !v)}
                onSendOne={() =>
                  void sendSingleRequest(
                    activeScenario,
                    activeUser,
                    engine,
                    cost
                  )
                }
                onBurst={handleBurst}
                onClearLog={() => void handleClearLog()}
              />

              <GuidedStepsRow
                onSendOne={() =>
                  void sendSingleRequest(
                    activeScenario,
                    activeUser,
                    engine,
                    cost
                  )
                }
                onBurst20={() => handleBurst(20)}
                onSwitchToBob={() => handleSelectUser("bob")}
              />
            </main>

            <ActivitySidebar
              explanation={currentState.explanation}
              accepted={currentState.accepted}
              blocked={currentState.blocked}
              recentRequests={currentState.recentRequests}
              engine={engine}
            />
          </div>
        </>
      )}

      {activeTab === "how-it-works" && (
        <main className="flex-1 min-h-0 overflow-hidden flex items-center justify-center p-4">
          <HowItWorksView onBackToSim={() => setActiveTab("simulator")} />
        </main>
      )}

      {activeTab === "about" && (
        <main className="flex-1 min-h-0 overflow-hidden flex items-center justify-center p-4">
          <AboutView onBackToSim={() => setActiveTab("simulator")} />
        </main>
      )}
    </div>
  );
}
