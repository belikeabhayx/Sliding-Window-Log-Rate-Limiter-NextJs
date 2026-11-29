export type NavTab = "simulator" | "how-it-works" | "about";

export type EngineType = "memory" | "redis";

export interface Scenario {
  readonly id: string;
  readonly name: string;
  readonly limit: number;
  readonly windowMs: number;
  readonly summary: string;
  readonly description: string;
}

export interface UserProfile {
  readonly id: string;
  readonly name: string;
  readonly initial: string;
  readonly dotClass: string;
  readonly nodeBgClass: string;
  readonly nodeBorderClass: string;
  readonly nodeTextClass: string;
  readonly nameTextClass: string;
}

export interface LogTimestampEntry {
  readonly id: string;
  readonly recordedAt: number;
  readonly expiresAt: number;
}

export interface RequestRecord {
  readonly id: string;
  readonly timestamp: number;
  readonly userId: string;
  readonly userName: string;
  readonly allowed: boolean;
  readonly status: number;
  readonly cost: number;
  readonly remaining: number;
  readonly limit: number;
  readonly retryAfterMs: number;
  readonly latencyMs: number;
  readonly engine: EngineType;
}

export interface ExplanationState {
  readonly title?: string;
  readonly text: string;
  readonly tone: "neutral" | "allowed" | "blocked" | "info";
}

export interface UserScenarioState {
  readonly accepted: number;
  readonly blocked: number;
  readonly entries: readonly LogTimestampEntry[];
  readonly recentRequests: readonly RequestRecord[];
  readonly lastRetryAfterMs: number;
  readonly explanation: ExplanationState;
}

export interface ActivePacket {
  readonly id: string;
  readonly allowed: boolean;
  readonly createdAt: number;
}

export const SCENARIOS: readonly Scenario[] = [
  {
    id: "demo-api",
    name: "Demo API",
    limit: 10,
    windowMs: 5000,
    summary: "10 max · 5s window",
    description: "Fast 5-second rolling window for watching timestamp pruning live.",
  },
  {
    id: "login-page",
    name: "Login Page",
    limit: 5,
    windowMs: 60000,
    summary: "5 max · 60s window",
    description: "Strict brute-force protection allowing 5 login attempts per rolling minute.",
  },
  {
    id: "search-bar",
    name: "Search Bar",
    limit: 20,
    windowMs: 10000,
    summary: "20 max · 10s window",
    description: "High-throughput autocomplete allowing 20 queries per rolling 10 seconds.",
  },
  {
    id: "file-upload",
    name: "File Upload",
    limit: 3,
    windowMs: 30000,
    summary: "3 max · 30s window",
    description: "Heavy endpoint limited to 3 uploads per rolling 30 seconds.",
  },
];

export const USERS: readonly UserProfile[] = [
  {
    id: "alice",
    name: "Alice",
    initial: "A",
    dotClass: "bg-indigo-600",
    nodeBgClass: "bg-indigo-50",
    nodeBorderClass: "border-indigo-300",
    nodeTextClass: "text-indigo-700",
    nameTextClass: "text-indigo-600",
  },
  {
    id: "bob",
    name: "Bob",
    initial: "B",
    dotClass: "bg-emerald-600",
    nodeBgClass: "bg-emerald-50",
    nodeBorderClass: "border-emerald-300",
    nodeTextClass: "text-emerald-700",
    nameTextClass: "text-emerald-600",
  },
  {
    id: "charlie",
    name: "Charlie",
    initial: "C",
    dotClass: "bg-orange-600",
    nodeBgClass: "bg-orange-50",
    nodeBorderClass: "border-orange-300",
    nodeTextClass: "text-orange-700",
    nameTextClass: "text-orange-600",
  },
  {
    id: "guest",
    name: "Guest",
    initial: "G",
    dotClass: "bg-slate-600",
    nodeBgClass: "bg-slate-100",
    nodeBorderClass: "border-slate-300",
    nodeTextClass: "text-slate-700",
    nameTextClass: "text-slate-700",
  },
];

export function formatWindowDuration(windowMs: number): string {
  if (windowMs >= 60000 && windowMs % 60000 === 0) {
    return `${windowMs / 60000}m`;
  }
  return `${Math.round(windowMs / 1000)}s`;
}

export function createInitialUserState(scenario: Scenario): UserScenarioState {
  return {
    accepted: 0,
    blocked: 0,
    entries: [],
    recentRequests: [],
    lastRetryAfterMs: 0,
    explanation: {
      text: `A Sliding Window Log records the exact timestamp of each allowed request and prunes entries older than ${formatWindowDuration(
        scenario.windowMs
      )}. Click Send 1 Request to see it in action!`,
      tone: "neutral",
    },
  };
}
