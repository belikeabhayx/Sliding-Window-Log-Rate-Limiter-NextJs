"use client";

import React from "react";
import { Scenario, UserProfile } from "./types";

interface ScenarioUserBarProps {
  scenarios: readonly Scenario[];
  activeScenarioId: string;
  onSelectScenario: (id: string) => void;
  users: readonly UserProfile[];
  activeUserId: string;
  onSelectUser: (id: string) => void;
}

export function ScenarioUserBar({
  scenarios,
  activeScenarioId,
  onSelectScenario,
  users,
  activeUserId,
  onSelectUser,
}: ScenarioUserBarProps) {
  return (
    <div className="border-b border-slate-200 bg-white px-3.5 sm:px-5 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 shrink-0">
      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 min-w-0">
        <span className="text-[11px] sm:text-xs font-medium text-slate-400 shrink-0">
          Scenario
        </span>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
          {scenarios.map((scenario) => {
            const isActive = scenario.id === activeScenarioId;
            return (
              <button
                key={scenario.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectScenario(scenario.id)}
                className={`inline-flex items-center justify-between sm:justify-start gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer min-w-0 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-2xs font-medium"
                    : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/70 font-medium"
                }`}
              >
                <span className="truncate">{scenario.name}</span>
                <span
                  className={`text-[10px] sm:text-[11px] font-normal truncate ${
                    isActive ? "text-slate-300" : "text-slate-400"
                  }`}
                >
                  {scenario.summary}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
        <span className="text-[11px] sm:text-xs font-medium text-slate-400 shrink-0">
          User
        </span>
        <div
          className="flex-1 sm:flex-initial bg-slate-100/80 p-1 rounded-full grid grid-cols-4 sm:flex items-center gap-0.5 border border-slate-200/60"
          role="group"
          aria-label="Simulated user"
        >
          {users.map((user) => {
            const isActive = user.id === activeUserId;
            return (
              <button
                key={user.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectUser(user.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-2xs font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${user.dotClass}`}
                />
                <span className="truncate">{user.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
