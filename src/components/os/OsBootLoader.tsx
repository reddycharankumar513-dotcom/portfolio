"use client";

import React, { useEffect, useState } from "react";

const BOOT_MESSAGES = [
  "Loading profile data",
  "Importing project registry",
  "Validating credentials",
  "Initializing interface",
  "System online",
];

export function OsBootLoader() {
  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown = window.sessionStorage.getItem("ckr-system-booted");
    if (prefersReduced || alreadyShown) return;

    setVisible(true);
    window.sessionStorage.setItem("ckr-system-booted", "1");

    let current = 0;
    const timer = window.setInterval(() => {
      current = Math.min(100, current + (current < 70 ? 14 : 10));
      setPercent(current);
      if (current >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setVisible(false), 240);
      }
    }, 85);

    return () => window.clearInterval(timer);
  }, []);

  if (!visible) return null;

  const stageIndex = Math.min(
    BOOT_MESSAGES.length - 1,
    Math.floor((percent / 100) * (BOOT_MESSAGES.length - 0.01))
  );
  const padded = String(percent).padStart(3, "0");

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#050505] text-[#F5F5F0] p-6 sm:p-10"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          {/* 5-square editorial grid mark */}
          <div className="grid grid-cols-3 gap-1" aria-hidden="true">
            <span className="h-2 w-2 bg-[#F5F5F0]" />
            <span className="h-2 w-2 bg-[#00E5FF]" />
            <span className="h-2 w-2 bg-[#F5F5F0]" />
            <span className="h-2 w-2 bg-[#F5F5F0]" />
            <span className="h-2 w-2 bg-transparent" />
            <span className="h-2 w-2 bg-[#00FF88]" />
          </div>
          <span className="font-mono-code text-xs tracking-[0.22em] text-[#F5F5F0]">
            CKR / SYSTEM BOOT
          </span>
        </div>

        <button
          type="button"
          onClick={() => setVisible(false)}
          className="rounded border border-white/20 px-3 py-1 font-mono-code text-xs text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
        >
          [SKIP INTRO]
        </button>
      </div>

      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <p className="font-heading text-5xl sm:text-8xl font-bold tracking-tight text-[#F5F5F0]">
            {padded}
            <span className="text-[#00E5FF]">%</span>
          </p>
          <p className="font-mono-code text-xs sm:text-sm uppercase tracking-[0.2em] text-[#00FF88]">
            INITIALIZING DEVELOPER ENVIRONMENT
          </p>
        </div>

        <div className="h-2 w-full bg-zinc-900 overflow-hidden border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#00E5FF] via-[#8B5CF6] to-[#00FF88] transition-all duration-100"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="grid gap-1.5 font-mono-code text-xs sm:grid-cols-5">
          {BOOT_MESSAGES.map((msg, i) => (
            <div
              key={msg}
              className={`border-l-2 pl-2.5 py-1 ${
                i <= stageIndex
                  ? i === BOOT_MESSAGES.length - 1
                    ? "border-[#00FF88] text-[#00FF88]"
                    : "border-[#00E5FF] text-[#F5F5F0]"
                  : "border-zinc-800 text-zinc-600"
              }`}
            >
              <span className="block text-[10px] opacity-60">0{i + 1}</span>
              <span>{msg}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between font-mono-code text-[11px] text-zinc-500 border-t border-white/10 pt-4">
        <span>CHARAN KUMAR REDDY KONDAVARIPALLI</span>
        <span>AI / ML · FULL-STACK PORTFOLIO</span>
      </div>
    </div>
  );
}
