"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  Award,
  CheckCircle2,
  ExternalLink,
  Flame,
  FolderGit2,
  GitFork,
  Info,
  RefreshCw,
  Star,
  Trophy,
} from "lucide-react";
import { PlatformLogo } from "@/components/coding/PlatformLogo";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import type { CodingProfileEntry } from "@/lib/schemas";
import type { GitHubDashboardData, GitHubRepoSummary } from "@/lib/github";

export interface UnifiedCodingPayload {
  lastSyncedAt: string;
  crossPlatformDisclaimer: string;
  summary: {
    totalPlatforms: number;
    competitivePlatforms: number;
    crossPlatformSolvedSum: number | null;
    solvedReportingPlatforms: number;
    totalCodingBadges: number;
    totalVerifiedPortfolioBadges: number;
    publicRepositories: number;
    githubStars: number;
    githubForks: number;
  };
  profiles: CodingProfileEntry[];
  combinedLanguages: Array<{ name: string; count: number }>;
  combinedHeatmap: Record<string, number>;
  github: GitHubDashboardData | null;
  enrichedRepos: Array<
    GitHubRepoSummary & {
      liveDeploymentUrl?: string | null;
      portfolioSlug?: string | null;
    }
  >;
  verifiedSkillBadges: Array<{
    id: string;
    title: string;
    organization: string;
    badgeImage?: string | null;
  }>;
}

function AnimatedCounter({ value, suffix = "" }: { value: number | null | undefined; suffix?: string }) {
  const { reducedMotion } = usePortfolioTheme();
  const [display, setDisplay] = useState(value ?? 0);

  useEffect(() => {
    if (value === null || value === undefined) return;
    if (reducedMotion || value === 0) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const id = window.setInterval(() => {
      frame += 1;
      setDisplay(Math.round((value * frame) / totalFrames));
      if (frame >= totalFrames) window.clearInterval(id);
    }, 18);
    return () => window.clearInterval(id);
  }, [value, reducedMotion]);

  if (value === null || value === undefined) {
    return <span className="font-mono-code text-sm text-slate-500">N/A</span>;
  }

  return (
    <span>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

function DifficultyRing({
  easy,
  medium,
  hard,
  total,
}: {
  easy: number;
  medium: number;
  hard: number;
  total: number;
}) {
  const safeTotal = Math.max(1, total);
  const r = 46;
  const c = 2 * Math.PI * r;
  const easyLen = (easy / safeTotal) * c;
  const medLen = (medium / safeTotal) * c;
  const hardLen = (hard / safeTotal) * c;

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#00FF88"
            strokeWidth="10"
            strokeDasharray={`${easyLen} ${c}`}
            strokeDashoffset={0}
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#FBBF24"
            strokeWidth="10"
            strokeDasharray={`${medLen} ${c}`}
            strokeDashoffset={-easyLen}
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#FB7185"
            strokeWidth="10"
            strokeDasharray={`${hardLen} ${c}`}
            strokeDashoffset={-(easyLen + medLen)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl font-bold text-white">{total}</span>
          <span className="font-mono-code text-[10px] text-slate-400">SOLVED</span>
        </div>
      </div>

      <div className="space-y-2 text-xs flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[#00FF88] font-medium">Easy</span>
          <span className="font-mono-code text-slate-200">{easy}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-amber-300 font-medium">Medium</span>
          <span className="font-mono-code text-slate-200">{medium}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-rose-400 font-medium">Hard</span>
          <span className="font-mono-code text-slate-200">{hard}</span>
        </div>
      </div>
    </div>
  );
}

function HeatmapGrid({ heatmap, title }: { heatmap: Record<string, number>; title: string }) {
  const cells = useMemo(() => {
    const days = 112; // 16 weeks
    const now = Date.now();
    const dayMs = 86_400_000;
    return Array.from({ length: days }, (_, idx) => {
      const offset = days - 1 - idx;
      const iso = new Date(now - offset * dayMs).toISOString().slice(0, 10);
      return { iso, count: heatmap[iso] ?? 0 };
    });
  }, [heatmap]);

  const activeCount = Object.values(heatmap).filter((v) => v > 0).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="font-heading text-sm font-semibold text-white">{title}</p>
        <span className="font-mono-code text-[11px] text-[#00FF88]">
          {activeCount} recorded active days
        </span>
      </div>
      <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1">
        {cells.map((cell) => (
          <div
            key={cell.iso}
            title={`${cell.iso}: ${cell.count} activities`}
            className={`h-3 w-3 rounded-[2px] border border-slate-800/70 ${
              cell.count === 0
                ? "bg-slate-900"
                : cell.count === 1
                ? "bg-[#00FF88]/35"
                : cell.count <= 3
                ? "bg-[#00FF88]/65"
                : "bg-[#00FF88]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function CodingProfilesFullDashboard({ initialData }: { initialData: UnifiedCodingPayload }) {
  const [data, setData] = useState<UnifiedCodingPayload>(initialData);
  const [syncing, setSyncing] = useState(false);

  const handleRefresh = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/coding/summary?refresh=1");
      if (res.ok) {
        const json = (await res.json()) as UnifiedCodingPayload & { ok?: boolean };
        setData(json);
      }
    } finally {
      setSyncing(false);
    }
  };

  const leetcode = data.profiles.find((p) => p.id === "leetcode");
  const hackerrank = data.profiles.find((p) => p.id === "hackerrank");
  const codechef = data.profiles.find((p) => p.id === "codechef");
  const gfg = data.profiles.find((p) => p.id === "geeksforgeeks");
  const githubProfile = data.profiles.find((p) => p.id === "github");

  const maxLangCount = Math.max(1, ...(data.combinedLanguages.map((l) => l.count) || [1]));

  return (
    <div className="space-y-10">
      {/* Header & Refresh Controls */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
            Developer &amp; Competitive Coding Telemetry
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white mt-1">
            Coding Profiles &amp; Developer Analytics
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Unified analytics across LeetCode, HackerRank, CodeChef, GeeksforGeeks, GitHub, and LinkedIn. All metrics strictly distinguish live API data, admin-verified records, and unavailable endpoints.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-slate-950 hover:opacity-95 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Synchronizing Platforms..." : "Sync All Platforms"}</span>
          </button>
          <span className="font-mono-code text-[11px] text-slate-400">
            Last synced: {new Date(data.lastSyncedAt).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Loading Skeleton Strip during manual sync */}
      {syncing ? (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="glass-panel h-24 rounded-2xl bg-slate-900/60" />
          ))}
        </div>
      ) : (
        /* Unified Combined Coding KPI Bento */
        <div className="space-y-3">
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Total Verified Platforms</p>
              <p className="font-heading text-3xl font-bold text-[#00F5FF] mt-1">
                <AnimatedCounter value={data.summary.totalPlatforms} />
              </p>
              <p className="font-mono-code text-[10px] text-slate-400 mt-1">
                {data.summary.competitivePlatforms} Coding · GitHub · LinkedIn
              </p>
            </div>

            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Cross-Platform Solved Sum</p>
              <p className="font-heading text-3xl font-bold text-[#00FF88] mt-1">
                <AnimatedCounter value={data.summary.crossPlatformSolvedSum} />
              </p>
              <p className="font-mono-code text-[10px] text-slate-400 mt-1">
                {data.summary.solvedReportingPlatforms} reporting platform(s)
              </p>
            </div>

            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Total Verified Badges</p>
              <p className="font-heading text-3xl font-bold text-purple-300 mt-1">
                <AnimatedCounter
                  value={data.summary.totalCodingBadges + data.summary.totalVerifiedPortfolioBadges}
                />
              </p>
              <p className="font-mono-code text-[10px] text-slate-400 mt-1">
                {data.summary.totalCodingBadges} platform + {data.summary.totalVerifiedPortfolioBadges} digital badges
              </p>
            </div>

            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs text-slate-400">Public GitHub Repos</p>
              <p className="font-heading text-3xl font-bold text-amber-300 mt-1">
                <AnimatedCounter value={data.summary.publicRepositories} />
              </p>
              <p className="font-mono-code text-[10px] text-slate-400 mt-1">
                ★ {data.summary.githubStars} stars · {data.summary.githubForks} forks
              </p>
            </div>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-slate-400 px-1">
            <Info className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
            <span>{data.crossPlatformDisclaimer}</span>
          </p>
        </div>
      )}

      {/* All 6 Verified Profile Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.profiles.map((p) => {
          const badgeStyle =
            p.statsSource === "live-api"
              ? "border-emerald-400/40 bg-emerald-500/15 text-[#00FF88]"
              : p.statsSource === "manual-verified"
              ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-300"
              : "border-slate-700 bg-slate-900 text-slate-400";

          return (
            <div
              key={p.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700/80">
                      <PlatformLogo logoKey={p.logoKey} className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="font-heading text-lg font-bold text-white">{p.platform}</h2>
                      <p className="font-mono-code text-xs text-cyan-300">@{p.username}</p>
                    </div>
                  </div>
                  <span className={`rounded-md border px-2 py-0.5 font-mono-code text-[10px] ${badgeStyle}`}>
                    {p.statsSource === "live-api"
                      ? "Live API"
                      : p.statsSource === "manual-verified"
                      ? "Admin Verified"
                      : "Profile Linked"}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-black/50 p-3 text-xs space-y-1.5">
                  {p.id === "leetcode" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Solved / Acceptance</span>
                        <span className="font-mono-code text-[#00FF88]">
                          {p.stats.totalSolved ?? "Unavailable"}{" "}
                          {p.stats.acceptanceRate ? `(${p.stats.acceptanceRate}%)` : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Contest Rating / Streak</span>
                        <span className="font-mono-code text-cyan-300">
                          {p.stats.contestRating ?? "N/A"} · {p.stats.currentStreak ?? 0}d
                        </span>
                      </div>
                    </>
                  )}
                  {p.id === "hackerrank" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Platform Badges</span>
                        <span className="font-mono-code text-[#00FF88]">
                          {p.stats.totalBadges ?? "Unavailable"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Star Rating</span>
                        <span className="font-mono-code text-amber-300">
                          {p.stats.starRating ?? "Visit profile"}
                        </span>
                      </div>
                    </>
                  )}
                  {p.id === "codechef" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Rating / Highest</span>
                        <span className="font-mono-code text-amber-300">
                          {p.stats.contestRating ?? "Unavailable"}{" "}
                          {p.stats.highestRating ? `/ ${p.stats.highestRating}` : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Problems Solved / Stars</span>
                        <span className="font-mono-code text-cyan-300">
                          {p.stats.totalSolved ?? "N/A"} {p.stats.starRating ?? ""}
                        </span>
                      </div>
                    </>
                  )}
                  {p.id === "geeksforgeeks" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Coding Score / Solved</span>
                        <span className="font-mono-code text-[#00FF88]">
                          {p.stats.codingScore ?? "Unavailable"} / {p.stats.totalSolved ?? "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Streak / Inst. Rank</span>
                        <span className="font-mono-code text-cyan-300">
                          {p.stats.currentStreak ?? "N/A"} / {p.stats.institutionalRanking ?? "N/A"}
                        </span>
                      </div>
                    </>
                  )}
                  {p.id === "github" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Public Repos / Stars</span>
                        <span className="font-mono-code text-[#00FF88]">
                          {p.stats.publicRepos ?? 0} / {p.stats.totalStars ?? 0}★
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Followers / Forks</span>
                        <span className="font-mono-code text-cyan-300">
                          {p.stats.followers ?? 0} / {p.stats.totalForks ?? 0}
                        </span>
                      </div>
                    </>
                  )}
                  {p.id === "linkedin" && (
                    <p className="text-slate-300">
                      Official professional networking profile for internships &amp; engineering collaborations.
                    </p>
                  )}

                  {p.lastError ? (
                    <p className="text-[10px] text-amber-300/90 pt-1">{p.lastError}</p>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
                <span className="font-mono-code text-[10px] text-slate-500">
                  {new Date(p.lastUpdatedAt).toLocaleTimeString()}
                </span>
                <a
                  href={p.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00F5FF] hover:underline"
                >
                  <span>Visit Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deep-Dive LeetCode & Combined Heatmap Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <PlatformLogo logoKey="leetcode" className="h-5 w-5" />
              <h2 className="font-heading text-lg font-bold text-white">
                LeetCode Difficulty Breakdown
              </h2>
            </div>
            {leetcode?.stats.globalRanking ? (
              <span className="font-mono-code text-xs text-amber-300">
                Rank #{leetcode.stats.globalRanking.toLocaleString()}
              </span>
            ) : null}
          </div>

          {leetcode && typeof leetcode.stats.totalSolved === "number" ? (
            <>
              <DifficultyRing
                easy={leetcode.stats.easySolved ?? 0}
                medium={leetcode.stats.mediumSolved ?? 0}
                hard={leetcode.stats.hardSolved ?? 0}
                total={leetcode.stats.totalSolved}
              />
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center font-mono-code text-xs">
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <p className="text-[#00FF88] font-bold">{leetcode.stats.activeDays ?? 0}</p>
                  <p className="text-[10px] text-slate-400">Active Days</p>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <p className="text-amber-300 font-bold">{leetcode.stats.currentStreak ?? 0}d</p>
                  <p className="text-[10px] text-slate-400">Streak</p>
                </div>
                <div className="rounded-lg bg-slate-900/70 p-2">
                  <p className="text-cyan-300 font-bold">{leetcode.stats.maxStreak ?? 0}d</p>
                  <p className="text-[10px] text-slate-400">Max Streak</p>
                </div>
              </div>
              {leetcode.topics.length > 0 ? (
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <p className="font-mono-code text-[11px] text-slate-400">TOP DSA TOPICS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {leetcode.topics.slice(0, 8).map((t) => (
                      <span
                        key={t.name}
                        className="rounded-md border border-slate-700 bg-slate-900/80 px-2 py-0.5 font-mono-code text-[10px] text-cyan-200"
                      >
                        {t.name} ({t.count})
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-black/50 p-5 text-xs text-slate-400 space-y-2">
              <p className="text-slate-200 font-medium">
                Live LeetCode GraphQL metrics unavailable in this environment.
              </p>
              <p>
                Visit{" "}
                <a
                  href="https://leetcode.com/u/charan2026"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00F5FF] underline"
                >
                  leetcode.com/u/charan2026
                </a>{" "}
                or update verified statistics via <code>/admin/coding-profiles</code>.
              </p>
            </div>
          )}
        </div>

        {/* Combined Language Distribution + Combined Activity Heatmap */}
        <div className="glass-panel rounded-2xl p-6 lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#00F5FF]" />
              Cross-Platform Programming Language Distribution
            </h2>
            {data.combinedLanguages.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {data.combinedLanguages.slice(0, 8).map((lang) => (
                  <div key={lang.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-200">{lang.name}</span>
                      <span className="font-mono-code text-cyan-300">{lang.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00F5FF] via-[#8B5CF6] to-[#00FF88]"
                        style={{ width: `${Math.max(6, Math.round((lang.count / maxLangCount) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Language counts will appear as live sync or verified records report language usage.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800">
            <HeatmapGrid
              heatmap={data.combinedHeatmap}
              title="Combined Coding & Repository Activity Heatmap (Last 16 Weeks)"
            />
          </div>
        </div>
      </div>

      {/* Contest Performance & Platform Achievements / Badges */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-5 space-y-4">
          <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            Contest Performance &amp; Platform Metrics
          </h2>
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">LeetCode Contests</p>
                <p className="text-slate-400">Rating &amp; attended rounds</p>
              </div>
              <span className="font-mono-code text-amber-300">
                {leetcode?.stats.contestRating ?? "N/A"} ({leetcode?.stats.contestsParticipated ?? 0} contests)
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">CodeChef Contests</p>
                <p className="text-slate-400">Rating · Highest · Stars</p>
              </div>
              <span className="font-mono-code text-cyan-300">
                {codechef?.stats.contestRating ?? "Profile Linked"} {codechef?.stats.starRating ?? ""}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">GeeksforGeeks Practice</p>
                <p className="text-slate-400">Coding score · Streak</p>
              </div>
              <span className="font-mono-code text-[#00FF88]">
                {gfg?.stats.codingScore ?? "Profile Linked"}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 flex items-center justify-between">
              <div>
                <p className="font-semibold text-white">HackerRank Profile</p>
                <p className="text-slate-400">Language &amp; problem-solving badges</p>
              </div>
              <span className="font-mono-code text-emerald-300">
                {hackerrank?.stats.totalBadges ?? "Profile Linked"}
              </span>
            </div>
          </div>
        </div>

        {/* Verified Technical Badges from Project Assets */}
        <div className="glass-panel rounded-2xl p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-[#00FF88]" />
              Verified Language, Database &amp; AI Badges
            </h2>
            <Link href="/certifications" className="text-xs font-mono-code text-cyan-300 hover:underline">
              All Badges →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {data.verifiedSkillBadges.slice(0, 6).map((b) => (
              <Link
                key={b.id}
                href="/certifications"
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex items-center gap-3 hover:border-cyan-400/50 transition-colors"
              >
                {b.badgeImage ? (
                  <div className="relative h-11 w-11 rounded-lg bg-white p-1 shrink-0">
                    <Image src={b.badgeImage} alt={b.title} fill sizes="44px" className="object-contain p-0.5" />
                  </div>
                ) : null}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{b.title}</p>
                  <p className="text-[10px] text-slate-400 truncate">{b.organization}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* GitHub Repositories Connected to Live Vercel Deployments */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
              <FolderGit2 className="h-5 w-5 text-[#00F5FF]" />
              GitHub Repositories Connected to Live Deployments
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cross-referenced from @{githubProfile?.username} and verified Vercel deployment records ({data.enrichedRepos.length} repositories).
            </p>
          </div>
          <Link href="/github" className="font-mono-code text-xs text-[#00FF88] hover:underline">
            Open Full GitHub Explorer →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.enrichedRepos.slice(0, 12).map((repo) => (
            <div
              key={repo.id}
              className="rounded-xl border border-slate-800 bg-slate-950/65 p-4 flex flex-col justify-between gap-3 hover:border-cyan-400/40 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-heading text-sm font-bold text-white hover:text-[#00F5FF] break-all"
                  >
                    {repo.name}
                  </a>
                  <span className="font-mono-code text-[10px] text-purple-300 shrink-0">
                    {repo.language ?? "Mixed"}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {repo.description || "Verified public repository."}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 text-[11px] font-mono-code">
                <div className="flex items-center gap-3 text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-amber-300" /> {repo.stargazersCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3 w-3 text-purple-300" /> {repo.forksCount}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {repo.liveDeploymentUrl ? (
                    <a
                      href={repo.liveDeploymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#00FF88] hover:underline"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Live
                    </a>
                  ) : null}
                  {repo.portfolioSlug ? (
                    <Link
                      href={`/projects/${repo.portfolioSlug}`}
                      className="text-cyan-300 hover:underline"
                    >
                      Details
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Coding Activity Note */}
      <div className="flex items-center justify-center gap-2 font-mono-code text-xs text-slate-500 pb-2">
        <Flame className="h-3.5 w-3.5 text-[#00FF88]" />
        <span>All profile statistics follow strict source attribution (Live API vs Admin Verified vs Linked Profile).</span>
      </div>
    </div>
  );
}
