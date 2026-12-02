"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, Download, Github, Linkedin, Mail, Terminal } from "lucide-react";
import { Tilt3D } from "@/components/common/Tilt3D";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import type { Profile } from "@/lib/schemas";

const NeuralNetworkCanvas = dynamic(
  () => import("@/components/hero/NeuralNetworkCanvas").then((m) => m.NeuralNetworkCanvas),
  { ssr: false }
);

export function HeroSection({
  profile,
  stats,
}: {
  profile: Profile;
  stats: {
    totalProjects: number;
    liveProjects: number;
    totalCertifications: number;
    visualBadges: number;
  };
}) {
  const { setTerminalOpen, reducedMotion, isRecruiterMode } = usePortfolioTheme();
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || isRecruiterMode || profile.roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % profile.roles.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [profile.roles.length, reducedMotion, isRecruiterMode]);

  return (
    <section
      id="home"
      data-chapter="home"
      className="corridor-stage relative min-h-[calc(100vh-3.5rem)] flex flex-col justify-between overflow-hidden bg-[#050505] dotted-matrix-bg px-4 py-8 sm:px-6 lg:px-10"
    >
      {!isRecruiterMode ? (
        <>
          <NeuralNetworkCanvas />
          {/* 3D Perspective Corridor Framing Walls */}
          <div className="hidden lg:block" aria-hidden="true">
            <div className="corridor-wall corridor-wall-left" />
            <div className="corridor-wall corridor-wall-right" />
            <div className="corridor-wall corridor-wall-top" />
            <div className="corridor-wall corridor-wall-bottom" />
          </div>
          {/* Central Light Aperture Portal Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(0,229,255,0.14)_0%,rgba(139,92,246,0.06)_45%,transparent_72%)] blur-2xl"
          />
        </>
      ) : null}

      {/* Top technical metadata strip */}
      <div className="relative z-10 mx-auto max-w-7xl w-full flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3.5 font-mono-code text-[11px] uppercase tracking-widest text-zinc-400">
        <div className="flex items-center gap-3">
          <span className="bg-[#00E5FF] px-2 py-0.5 font-bold text-[#050505]">01</span>
          <span className="text-[#F5F5F0] tracking-[0.2em]">INTRODUCTION // PORTAL</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span>14.6819°N · 77.6006°E</span>
          <span>ADITYA UNIVERSITY</span>
          <span>B.TECH AI/ML · 2028</span>
          <span>CGPA 7.50</span>
          <span className="text-[#00FF88]">● OPEN TO INTERNSHIPS</span>
        </div>
      </div>

      {/* Main Architectural Portal Composition */}
      <div className="relative z-10 mx-auto max-w-7xl w-full grid gap-8 lg:grid-cols-12 items-center py-6 lg:py-10">
        <div className="lg:col-span-7 space-y-6">
          {/* Oversized Stacked Editorial Identity */}
          <div className="space-y-1">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.26em] text-zinc-400">
              AI &amp; ML ENGINEER · FULL-STACK BUILDER
            </p>
            <h1 className="font-heading font-bold uppercase tracking-tighter leading-[0.86] text-[clamp(2.8rem,7vw,5.8rem)] text-[#F5F5F0]">
              <span className="block">CHARAN</span>
              <span className="block text-outline-editorial">KUMAR REDDY</span>
              <span className="mt-2 inline-flex items-baseline gap-3 flex-wrap text-[clamp(1.25rem,2.6vw,2.15rem)] tracking-tight leading-tight">
                <span className="bg-[#F5F5F0] text-[#050505] px-2.5 py-0.5 font-bold">
                  AI / ML SYSTEMS
                </span>
                <span className="font-serif-editorial italic font-normal lowercase text-[#00E5FF]">
                  &amp; production web engineering
                </span>
              </span>
            </h1>
          </div>

          {/* Primary Headline + Role Ticker */}
          <div className="border-l-2 border-[#00E5FF] bg-[#101014]/75 px-4 py-3.5 backdrop-blur-sm space-y-2">
            <p className="font-heading text-base sm:text-xl font-bold uppercase tracking-tight text-[#F5F5F0]">
              BUILDING INTELLIGENT SYSTEMS. ENGINEERING REAL-WORLD SOLUTIONS.
            </p>
            <p className="font-mono-code text-xs sm:text-sm text-[#00FF88]">
              &gt; {profile.roles[roleIdx]}
              <span className="inline-block w-2 h-3.5 bg-[#00E5FF] ml-1.5 align-middle animate-pulse" />
            </p>
          </div>

          <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            B.Tech Artificial Intelligence and Machine Learning student at Aditya University building
            full-stack applications, intelligent systems, APIs, and data analytics platforms.
          </p>

          {/* High-Contrast Architectural Action Row */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="#projects"
              data-cursor="EXPLORE"
              className="inline-flex items-center gap-2 bg-[#F5F5F0] px-5 py-3 font-mono-code text-xs font-bold uppercase tracking-wider text-[#050505] hover:bg-[#00E5FF] transition-colors"
            >
              <span>Explore Work</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <a
              href={profile.resumeUrl}
              download
              onClick={() => {
                fetch("/api/analytics", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ type: "resume_download", target: "hero" }),
                }).catch(() => {});
              }}
              className="inline-flex items-center gap-2 border border-white/25 bg-[#101014] px-4 py-3 font-mono-code text-xs uppercase tracking-wider text-[#F5F5F0] hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Resume</span>
            </a>

            <a
              href={`https://github.com/${profile.githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 px-3.5 py-3 font-mono-code text-xs uppercase tracking-wider text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>

            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 px-3.5 py-3 font-mono-code text-xs uppercase tracking-wider text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 border border-white/15 px-3.5 py-3 font-mono-code text-xs uppercase tracking-wider text-zinc-300 hover:border-purple-400 hover:text-purple-300 transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact</span>
            </a>

            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="inline-flex items-center gap-2 border border-[#00FF88]/45 bg-[#00FF88]/10 px-3.5 py-3 font-mono-code text-xs uppercase tracking-wider text-[#00FF88] hover:bg-[#00FF88]/20 transition-colors"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Terminal</span>
            </button>
          </div>
        </div>

        {/* Architectural 3D Portal Portrait Frame */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end stage-3d">
          <div className="relative w-full max-w-sm">
            {/* Orbiting 3D Holographic Rings behind portrait */}
            {!isRecruiterMode ? (
              <div className="pointer-events-none absolute -inset-6 hidden sm:flex items-center justify-center" aria-hidden="true">
                <div className="ring-3d-orbit absolute h-80 w-80 rounded-full border border-[#00E5FF]/30" />
                <div className="ring-3d-orbit-rev absolute h-96 w-96 rounded-full border border-purple-400/20" />
              </div>
            ) : null}

            <Tilt3D maxTilt={10} scaleOnHover={1.02} ambientFloat>
              {/* Outer Aperture Ring + Viewfinder Label */}
              <div className="flex items-center justify-between border border-b-0 border-white/15 bg-[#101014] px-3 py-1.5 font-mono-code text-[10px] uppercase tracking-widest text-zinc-400">
                <span>PORTAL // CKR-01</span>
                <span className="text-[#00FF88]">[VERIFIED IDENTITY]</span>
              </div>

              {/* Corner crosshair brackets */}
              <div className="relative border border-white/25 bg-[#101014] p-2.5 shadow-[0_0_50px_rgba(0,229,255,0.16)]">
                <span className="absolute -top-1.5 -left-1.5 h-3 w-3 border-t-2 border-l-2 border-[#00E5FF]" />
                <span className="absolute -top-1.5 -right-1.5 h-3 w-3 border-t-2 border-r-2 border-[#00E5FF]" />
                <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-b-2 border-l-2 border-[#00FF88]" />
                <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-b-2 border-r-2 border-[#00FF88]" />

                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#050505]">
                  <Image
                    src={profile.profileImage}
                    alt={profile.fullName}
                    fill
                    priority
                    sizes="(max-width: 768px) 90vw, 384px"
                    className="object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-between px-3 font-mono-code text-[9px] uppercase tracking-widest text-[#F5F5F0]/80">
                    <span className="bg-[#050505]/70 px-1.5 py-0.5">SCAN 01</span>
                    <span className="bg-[#050505]/70 px-1.5 py-0.5 text-[#00E5FF]">ADITYA // 2028</span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050505] via-[#050505]/75 to-transparent p-4">
                    <p className="font-mono-code text-[10px] uppercase tracking-widest text-[#00E5FF]">
                      FIG. 01 // KONDAVARIPALLI
                    </p>
                    <p className="font-serif-editorial italic text-xl text-[#F5F5F0]">
                      {profile.fullName}
                    </p>
                  </div>
                </div>
              </div>
            </Tilt3D>

            {/* Dot-Matrix Calibrated Stats Strip */}
            <div className="mt-3 grid grid-cols-3 border border-white/15 bg-[#101014] divide-x divide-white/10 text-center">
              <Link href="/projects" className="card-3d p-3 hover:bg-white/5 transition-colors">
                <p className="dot-matrix-counter font-mono-code text-xl font-bold text-[#F5F5F0]">
                  {String(stats.totalProjects).padStart(2, "0")}
                </p>
                <p className="font-mono-code text-[10px] text-zinc-400">PROJECTS</p>
              </Link>
              <Link href="/certifications" className="card-3d p-3 hover:bg-white/5 transition-colors">
                <p className="dot-matrix-counter font-mono-code text-xl font-bold text-[#00E5FF]">
                  {String(stats.totalCertifications).padStart(2, "0")}
                </p>
                <p className="font-mono-code text-[10px] text-zinc-400">CERTS</p>
              </Link>
              <Link href="/coding-profiles" className="card-3d p-3 hover:bg-white/5 transition-colors">
                <p className="dot-matrix-counter font-mono-code text-xl font-bold text-[#00FF88]">
                  {String(stats.liveProjects).padStart(2, "0")}
                </p>
                <p className="font-mono-code text-[10px] text-zinc-400">LIVE APPS</p>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Calibrated Ruler + Scroll Prompt */}
      <div className="relative z-10 mx-auto max-w-7xl w-full pt-4 space-y-2">
        <div className="h-2.5 w-full ruler-ticks" />
        <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-widest text-zinc-500">
          <span>[SCROLL TO EXPLORE CHAPTERS 01–10]</span>
          <span>SYS // NEXT.JS + THREE.JS + GSAP</span>
        </div>
      </div>
    </section>
  );
}
