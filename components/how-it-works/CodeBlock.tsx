"use client";

import React, { useState } from "react";

interface CodeBlockProps {
  title: string;
  language: string;
  code: string;
}

export function CodeBlock({ title, language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 rounded-xl border border-slate-200/90 overflow-hidden shadow-2xs bg-slate-900">
      <div className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2 bg-slate-800/90 border-b border-slate-700/80">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[11px] text-slate-200 truncate">
            {title}
          </span>
          <span className="rounded bg-slate-700/80 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 shrink-0">
            {language}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="text-[11px] font-medium text-slate-300 hover:text-white bg-slate-700/70 hover:bg-slate-600/80 px-2.5 py-1 rounded-md transition-colors cursor-pointer shrink-0"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <pre className="w-full max-w-full p-3 sm:p-4 text-[11px] sm:text-xs font-mono text-slate-100 leading-relaxed overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
}
