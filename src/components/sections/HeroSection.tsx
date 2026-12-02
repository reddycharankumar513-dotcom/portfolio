"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Github, Linkedin, Mail, MapPin, Terminal } from "lucide-react";
import { NeuralNetworkCanvas } from "@/components/hero/NeuralNetworkCanvas";
import { ProfileFrame } from "@/components/common/ProfileFrame";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import type { Profile } from "@/lib/schemas";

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
  const { setTerminalOpen, reducedMotion } = usePortfolioTheme();
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || profile.roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % profile.roles.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [profile.roles.length, reducedMotion]);

  return (
    <section
      id="home"
      data-section="home"
      className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden cyber-grid-bg px-4 py-14 sm:px-6"
    >
      <NeuralNetworkCanvas />

      <div className="relative z-10 mx-auto max-w-7xl w-full grid gap-12 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-mono-code text-[#00FF88]">
            <span className="h-2 w-2 rounded-full bg-[#00FF88] animate-pulse" />
            <span>{profile.availabilityStatus}</span>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono-code text-xs sm:text-sm uppercase tracking-[0.18em] text-[#00F5FF]">
              {profile.fullName}
            </p>
            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-slate-50 leading-[1.08]">
              Building Intelligent Systems.{" "}
              <span className="block holo-gradient-text mt-1">
                Engineering Real-World Solutions.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">{profile.title}</p>
            <div className="flex items-center gap-2 font-mono-code text-sm sm:text-base text-purple-300 pt-0.5">
              <span className="text-[#00FF88]">&gt;</span>
              <span>{profile.roles[roleIdx]}</span>
              <span className="inline-block w-2 h-4 bg-cyan-400 animate-pulse" />
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {profile.summary}
          </p>

          {/* 5 Primary CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(0,245,255,0.3)] hover:opacity-95 transition-opacity"
            >
              <span>Explore My Projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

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
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-cyan-400/50 transition-colors"
            >
              <Download className="h-4 w-4 text-cyan-300" />
              <span>Download Resume</span>
            </a>

            <a
              href={`https://github.com/${profile.githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-cyan-400/50 transition-colors"
            >
              <Github className="h-4 w-4 text-slate-200" />
              <span>View GitHub</span>
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-purple-400/50 hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4 text-purple-300" />
              <span>Contact Me</span>
            </Link>

            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-mono-code text-[#00FF88] hover:bg-emerald-500/20 transition-colors"
            >
              <Terminal className="h-4 w-4" />
              <span>Launch Terminal</span>
            </button>
          </div>

          {/* Verified Links & Location */}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              {profile.location}
            </span>
            <a
              href={`https://github.com/${profile.githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#00F5FF] transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              github.com/{profile.githubUsername}
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#00F5FF] transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" />
              LinkedIn
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 hover:text-[#00F5FF] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" />
              {profile.email}
            </a>
          </div>
        </div>

        {/* Profile Portrait + Live Telemetry Card */}
        <div className="lg:col-span-5 flex flex-col items-center gap-6">
          <ProfileFrame
            src={profile.profileImage}
            alt={`${profile.fullName} portrait`}
            size="lg"
          />

          <div className="glass-panel w-full max-w-sm rounded-2xl p-4 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="font-heading text-2xl font-bold text-[#00F5FF]">
                {stats.totalProjects}
              </p>
              <p className="text-[11px] text-slate-400">Verified Projects</p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-[#00FF88]">
                {stats.liveProjects}
              </p>
              <p className="text-[11px] text-slate-400">Live on Vercel</p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-purple-300">
                {stats.totalCertifications}
              </p>
              <p className="text-[11px] text-slate-400">Certifications</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
