"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, Cpu, Rocket } from "lucide-react";
import { Tilt3D } from "@/components/common/Tilt3D";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  {
    num: "01",
    title: "Problem Analysis",
    log: "Defining constraints, domain entities, and verifiable success criteria.",
  },
  {
    num: "02",
    title: "System Architecture",
    log: "Designing schemas, API contracts, JWT/RBAC boundaries, and data flows.",
  },
  {
    num: "03",
    title: "Development",
    log: "Implementing modular React, Next.js, Node.js, Java, and Python services.",
  },
  {
    num: "04",
    title: "AI & Data Integration",
    log: "Wiring Scikit-learn, OpenCV, Pandas pipelines, Gemini/Claude & RAG grounding.",
  },
  {
    num: "05",
    title: "Testing & Optimization",
    log: "Executing TypeScript checks, unit tests, E2E audits, and CI/CD gates.",
  },
  {
    num: "06",
    title: "Deployment",
    log: "Shipping resilient production builds to Vercel with telemetry monitoring.",
  },
];

export function EngineeringProcessSection() {
  const { reducedMotion, isRecruiterMode } = usePortfolioTheme();
  const [activeStage, setActiveStage] = useState(0);
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion || isRecruiterMode) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top center",
        end: "bottom center",
        scrub: true,
        onUpdate: (self) => {
          const idx = Math.min(STAGES.length - 1, Math.floor(self.progress * STAGES.length));
          setActiveStage(idx);
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion, isRecruiterMode]);

  const countdown = `T-0${Math.max(0, STAGES.length - 1 - activeStage)}`;
  const altitude = Math.round(((activeStage + 1) / STAGES.length) * 100);
  const launched = activeStage === STAGES.length - 1;

  return (
    <section
      ref={containerRef}
      id="process"
      data-chapter="process"
      className="bg-[#050505] border-t border-white/10 px-4 py-20 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00E5FF]">
              05 — ENGINEERING PROCESS // MISSION CONTROL
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5F5F0] mt-1">
              From Idea To Deployment
            </h2>
          </div>
          <span className="font-mono-code text-xs text-[#00FF88]">
            {launched ? "STATUS: SYSTEM DEPLOYED" : `STAGE ${activeStage + 1} / ${STAGES.length} ACTIVE`}
          </span>
        </div>

        {/* Two-column 3D Mission Control (stacks cleanly on mobile < 1024px) */}
        <div data-animate-3d className="grid gap-6 lg:grid-cols-12 stage-3d">
          {/* Left Dark Telemetry Console */}
          <div className="lg:col-span-7 card-3d border border-white/15 bg-[#101014] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-code text-xs text-zinc-400">PRE-FLIGHT SEQUENCE</p>
                <p className="font-heading text-2xl font-bold text-[#F5F5F0] mt-0.5">
                  SIX CHECKS. THEN RELEASE.
                </p>
              </div>
              <div className="border border-[#00E5FF]/50 bg-[#050505] px-4 py-2 font-mono-code text-2xl font-bold text-[#00E5FF]">
                {countdown}
              </div>
            </div>

            <div className="space-y-2.5">
              {STAGES.map((stage, idx) => {
                const isDone = idx <= activeStage;
                const isCurrent = idx === activeStage;
                return (
                  <button
                    key={stage.num}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    className={cn(
                      "w-full text-left border px-4 py-3 transition-all flex items-start justify-between gap-3",
                      isCurrent
                        ? "border-[#00E5FF] bg-[#00E5FF]/10"
                        : isDone
                        ? "border-[#00FF88]/40 bg-[#050505]"
                        : "border-white/10 bg-[#050505]/60 opacity-70 hover:opacity-100"
                    )}
                  >
                    <div className="space-y-0.5">
                      <p className="font-heading text-sm sm:text-base font-bold text-[#F5F5F0]">
                        <span className="font-mono-code text-xs text-[#00E5FF] mr-2">
                          {stage.num}
                        </span>
                        {stage.title}
                      </p>
                      <p className="font-mono-code text-[11px] text-zinc-400">{stage.log}</p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 px-2.5 py-0.5 font-mono-code text-[10px] font-bold uppercase border",
                        isDone
                          ? "border-[#00FF88] bg-[#00FF88]/15 text-[#00FF88]"
                          : "border-zinc-700 text-zinc-500"
                      )}
                    >
                      {isDone ? "GO" : "WAIT"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Circuit Progress Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between font-mono-code text-[11px] text-zinc-400">
                <span>BUILD &amp; VERIFICATION TELEMETRY</span>
                <span className="text-[#00FF88]">{altitude}%</span>
              </div>
              <div className="h-2 w-full bg-[#050505] border border-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00E5FF] via-[#8B5CF6] to-[#00FF88] transition-all duration-300"
                  style={{ width: `${altitude}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Paper Editorial 3D Launch Pad */}
          <Tilt3D maxTilt={7} scaleOnHover={1.015} className="lg:col-span-5">
            <div className="h-full paper-band border border-white/20 p-6 sm:p-8 flex flex-col justify-between min-h-[420px] relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-black/15 pb-3 font-mono-code text-xs">
              <span className="font-bold">LAUNCH PAD // CKR-01</span>
              <span className="bg-[#050505] text-[#00FF88] px-2.5 py-1">
                ALT {String(altitude).padStart(3, "0")}
              </span>
            </div>

            {/* Abstract Modular AI Launch Vehicle (original geometric SVG reacting to stage) */}
            <div className="relative flex-1 flex items-center justify-center py-6">
              <div
                className="transition-transform duration-500 flex flex-col items-center"
                style={{
                  transform: `translateY(${launched ? "-22px" : `${(5 - activeStage) * 4}px`})`,
                }}
              >
                <svg
                  viewBox="0 0 180 220"
                  className="h-52 w-44"
                  aria-label="Modular AI Launch Vehicle Diagram"
                >
                  {/* Orbital rings */}
                  <circle
                    cx="90"
                    cy="105"
                    r="72"
                    fill="none"
                    stroke="rgba(5,5,5,0.12)"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx="90"
                    cy="105"
                    r={42 + activeStage * 4}
                    fill="none"
                    stroke="#00E5FF"
                    strokeOpacity={activeStage >= 3 ? "0.8" : "0.25"}
                    strokeWidth="1.5"
                  />

                  {/* Nosecone (Stage 01-02) */}
                  <polygon
                    points="90,22 114,68 66,68"
                    fill="#050505"
                    stroke="#00E5FF"
                    strokeWidth="2"
                  />
                  {/* AI Core Payload (Stage 03-04) */}
                  <rect
                    x="66"
                    y={activeStage >= 2 ? 70 : 78}
                    width="48"
                    height="46"
                    fill="#101014"
                    stroke={activeStage >= 3 ? "#00FF88" : "#050505"}
                    strokeWidth="2"
                  />
                  <circle
                    cx="90"
                    cy={activeStage >= 2 ? 93 : 101}
                    r="9"
                    fill={activeStage >= 3 ? "#00E5FF" : "#A1A1AA"}
                  />

                  {/* Propulsion Stage (Stage 05-06) */}
                  <rect
                    x="70"
                    y={activeStage >= 4 ? 118 : 132}
                    width="40"
                    height="36"
                    fill="#050505"
                  />
                  {/* Side Boosters */}
                  <polygon points="66,120 46,162 66,154" fill="#8B5CF6" />
                  <polygon points="114,120 134,162 114,154" fill="#8B5CF6" />

                  {/* Exhaust Plume on Launch */}
                  {activeStage >= 4 ? (
                    <polygon
                      points={launched ? "75,156 105,156 90,212" : "80,156 100,156 90,185"}
                      fill="#00E5FF"
                      fillOpacity="0.85"
                    />
                  ) : null}
                </svg>

                <div className="mt-2 inline-flex items-center gap-2 bg-[#050505] text-[#F5F5F0] px-3 py-1.5 font-mono-code text-[11px]">
                  {launched ? (
                    <>
                      <Rocket className="h-3.5 w-3.5 text-[#00FF88]" />
                      <span>LIFTOFF · PRODUCTION VERIFIED</span>
                    </>
                  ) : activeStage >= 3 ? (
                    <>
                      <Cpu className="h-3.5 w-3.5 text-[#00E5FF]" />
                      <span>AI &amp; DATA MODULES LOCKED</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00FF88]" />
                      <span>ASSEMBLING ARCHITECTURE</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-black/15 pt-3 flex items-center justify-between font-mono-code text-[11px]">
              <span>ACTIVE: {STAGES[activeStage].title.toUpperCase()}</span>
              <span>CLICK STAGE TO INSPECT</span>
            </div>
            </div>
          </Tilt3D>
        </div>
      </div>
    </section>
  );
}
