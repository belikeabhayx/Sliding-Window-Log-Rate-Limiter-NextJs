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
    <div className="border-b border-slate-200 bg-white px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-400 mr-1">Scenario</span>
        {scenarios.map((scenario) => {
          const isActive = scenario.id === activeScenarioId;
          return (
            <button
              key={scenario.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectScenario(scenario.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                isActive
                  ? "bg-slate-900 text-white shadow-2xs font-medium"
                  : "bg-slate-100/80 text-slate-700 hover:bg-slate-200/70 font-medium"
              }`}
            >
              <span>{scenario.name}</span>
              <span
                className={`text-[11px] font-normal ${
                  isActive ? "text-slate-300" : "text-slate-400"
                }`}
              >
                {scenario.summary}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-400">User</span>
        <div
          className="bg-slate-100/80 p-1 rounded-full flex items-center gap-0.5 border border-slate-200/60"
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
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-2xs font-medium"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${user.dotClass}`} />
                <span>{user.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
