"use client";

import React, { useEffect, useState } from "react";
import { Cpu } from "lucide-react";

const BOOT_STEPS = [
  "Initializing Portfolio OS...",
  "Loading Developer Profile...",
  "Connecting Neural Networks...",
  "Loading Project Database...",
  "Authenticating Digital Credentials...",
  "System Ready.",
];

export function OsBootLoader() {
  const [visible, setVisible] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyShown = window.sessionStorage.getItem("portfolio-os-booted");
    if (prefersReduced || alreadyShown) return;

    setVisible(true);
    window.sessionStorage.setItem("portfolio-os-booted", "1");

    const interval = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= BOOT_STEPS.length - 1) {
          window.clearInterval(interval);
          window.setTimeout(() => setVisible(false), 260);
          return prev;
        }
        return prev + 1;
      });
    }, 180);

    return () => window.clearInterval(interval);
  }, []);

  if (!visible) return null;

  const progress = Math.round(((stepIndex + 1) / BOOT_STEPS.length) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050510]/95 backdrop-blur-xl px-6"
    >
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl border border-cyan-400/30">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 border border-cyan-400/40 text-cyan-300 shadow-[0_0_24px_rgba(0,245,255,0.35)]">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <p className="font-heading text-sm font-semibold tracking-wider text-slate-100">
                CHARAN AI OS
              </p>
              <p className="font-mono-code text-[11px] text-cyan-400">v2.6 · PORTFOLIO KERNEL</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="font-mono-code text-xs text-slate-400 hover:text-cyan-300 transition-colors"
          >
            [SKIP]
          </button>
        </div>

        <div className="space-y-1.5 font-mono-code text-xs mb-5 min-h-[126px]">
          {BOOT_STEPS.slice(0, stepIndex + 1).map((line, i) => (
            <div
              key={line}
              className={
                i === BOOT_STEPS.length - 1
                  ? "text-[#00FF88] font-semibold"
                  : i === stepIndex
                  ? "text-cyan-300"
                  : "text-slate-400"
              }
            >
              <span className="text-purple-400 mr-2">&gt;</span>
              {line}
              {i === stepIndex && i < BOOT_STEPS.length - 1 ? (
                <span className="inline-block w-2 h-3.5 ml-1 bg-cyan-400 animate-pulse align-middle" />
              ) : null}
            </div>
          ))}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00F5FF] via-[#8B5CF6] to-[#00FF88] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
