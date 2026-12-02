"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ExternalLink,
  GitFork,
  Github,
  RefreshCw,
  Search,
  Star,
  Users,
} from "lucide-react";
import type { GitHubDashboardData } from "@/lib/github";

export function GitHubDashboardClient({ initialData }: { initialData: GitHubDashboardData }) {
  const [data, setData] = useState<GitHubDashboardData>(initialData);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("All");

  async function refreshGitHub() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/github?refresh=1");
      if (res.ok) {
        const json = (await res.json()) as GitHubDashboardData;
        setData(json);
      }
    } finally {
      setRefreshing(false);
    }
  }

  const languagesList = useMemo(
    () => ["All", ...data.languages.map((l) => l.name)],
    [data.languages]
  );

  const filteredRepos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.repos.filter((r) => {
      if (langFilter !== "All" && r.language !== langFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [data.repos, langFilter, search]);

  // Build real 12-week activity density heatmap from repository update & public event timestamps
  const activityCells = useMemo(() => {
    const weeks = 16;
    const days = 7;
    const now = Date.now();
    const dayMs = 86_400_000;
    const counts = new Map<number, number>();

    const allDates = [
      ...data.repos.map((r) => r.updatedAt),
      ...data.recentActivity.map((a) => a.createdAt),
    ];

    for (const iso of allDates) {
      const ts = new Date(iso).getTime();
      if (Number.isNaN(ts)) continue;
      const diffDays = Math.floor((now - ts) / dayMs);
      if (diffDays >= 0 && diffDays < weeks * days) {
        counts.set(diffDays, (counts.get(diffDays) ?? 0) + 1);
      }
    }

    return Array.from({ length: weeks * days }, (_, idx) => {
      const daysAgo = weeks * days - 1 - idx;
      const count = counts.get(daysAgo) ?? 0;
      return { daysAgo, count };
    });
  }, [data.repos, data.recentActivity]);

  return (
    <div className="space-y-8">
      {/* Header + Sync Status */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.profile.avatarUrl}
            alt={data.profile.login}
            className="h-16 w-16 rounded-2xl border border-cyan-400/40 object-cover"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heading text-xl font-bold text-white">{data.profile.name}</h2>
              <span className="rounded-md bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 font-mono-code text-[10px] text-[#00FF88]">
                {data.source === "github-api" ? "Live GitHub API" : "Verified Repo Fallback"}
              </span>
            </div>
            <a
              href={data.profile.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code text-xs text-cyan-300 hover:underline inline-flex items-center gap-1"
            >
              <Github className="h-3.5 w-3.5" /> @{data.profile.login}
            </a>
            {data.profile.bio ? (
              <p className="text-xs text-slate-400 mt-1 max-w-xl">{data.profile.bio}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <button
            type="button"
            onClick={refreshGitHub}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-[#00F5FF] hover:bg-cyan-400/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Syncing..." : "Sync GitHub Data"}</span>
          </button>
          <p className="font-mono-code text-[11px] text-slate-400">
            Last synced: {new Date(data.lastSyncedAt).toLocaleString()}
          </p>
        </div>
      </div>

      {data.warning ? (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          {data.warning}
        </div>
      ) : null}

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Public Repositories</p>
          <p className="font-heading text-3xl font-bold text-[#00F5FF] mt-1">
            {data.profile.publicRepos}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-amber-300" /> Total Stars
          </p>
          <p className="font-heading text-3xl font-bold text-amber-300 mt-1">
            {data.totalStars}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <GitFork className="h-3.5 w-3.5 text-purple-300" /> Total Forks
          </p>
          <p className="font-heading text-3xl font-bold text-purple-300 mt-1">
            {data.totalForks}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-[#00FF88]" /> Followers / Following
          </p>
          <p className="font-heading text-3xl font-bold text-[#00FF88] mt-1">
            {data.profile.followers} <span className="text-base text-slate-400">/ {data.profile.following}</span>
          </p>
        </div>
      </div>

      {/* Languages + Terminal-Green Activity Matrix */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-5 space-y-4">
          <h3 className="font-heading text-base font-bold text-white">
            Language Distribution
          </h3>
          <div className="space-y-3">
            {data.languages.slice(0, 7).map((lang) => (
              <div key={lang.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200 font-medium">{lang.name}</span>
                  <span className="font-mono-code text-slate-400">
                    {lang.count} repos ({lang.percentage}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6]"
                    style={{ width: `${Math.max(4, lang.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-white flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#00FF88]" />
              Repository Update &amp; Event Matrix (Last 16 Weeks)
            </h3>
            <span className="font-mono-code text-[11px] text-[#00FF88]">
              {data.recentActivity.length} recent events
            </span>
          </div>

          <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1">
            {activityCells.map((cell) => (
              <div
                key={cell.daysAgo}
                title={`${cell.daysAgo} days ago: ${cell.count} updates/events`}
                className={`h-3.5 w-3.5 rounded-sm border border-slate-800/70 ${
                  cell.count === 0
                    ? "bg-slate-900"
                    : cell.count === 1
                    ? "bg-[#00FF88]/35"
                    : cell.count === 2
                    ? "bg-[#00FF88]/65"
                    : "bg-[#00FF88]"
                }`}
              />
            ))}
          </div>

          {data.recentActivity.length > 0 ? (
            <div className="pt-3 border-t border-slate-800 space-y-1.5 max-h-36 overflow-y-auto">
              {data.recentActivity.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between font-mono-code text-[11px] text-slate-300"
                >
                  <span className="truncate">
                    <span className="text-[#00FF88]">{act.type}</span> · {act.repoName}
                  </span>
                  <span className="text-slate-500 shrink-0 ml-2">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono-code text-xs text-slate-500">
              No recent public push events returned by GitHub API in the current window.
            </p>
          )}
        </div>
      </div>

      {/* Repository Explorer */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-heading text-xl font-bold text-white">
            Public Repositories ({filteredRepos.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search repos..."
                className="glass-panel rounded-xl pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              aria-label="Filter by language"
              className="glass-panel rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              {languagesList.map((l) => (
                <option key={l} value={l} className="bg-slate-900">
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRepos.map((repo) => (
            <div key={repo.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-heading text-base font-bold text-white hover:text-[#00F5FF] break-all"
                  >
                    {repo.name}
                  </a>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-1" />
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {repo.description || "Public repository under Charan Kumar Reddy's GitHub profile."}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 font-mono-code text-[11px] text-slate-400">
                <span>{repo.language ?? "Mixed"}</span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-amber-300" /> {repo.stargazersCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3 w-3 text-purple-300" /> {repo.forksCount}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
