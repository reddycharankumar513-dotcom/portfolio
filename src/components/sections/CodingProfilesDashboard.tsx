"use client";

import React, { useEffect, useState } from "react";
import { Code2, ExternalLink, RefreshCw, Terminal } from "lucide-react";
import type { CodingProfileStatus } from "@/lib/coding-profiles";

const INITIAL_PROFILES: CodingProfileStatus[] = [
  {
    platform: "LeetCode",
    handle: "charan2026",
    url: "https://leetcode.com/u/charan2026",
    liveStatsAvailable: false,
    statsSource: "verified-link-only",
    note: "Checking public LeetCode profile...",
  },
  {
    platform: "HackerRank",
    handle: "24b11ai195",
    url: "https://hackerrank.com/profile/24b11ai195",
    liveStatsAvailable: false,
    statsSource: "verified-link-only",
    note: "Verified profile link from resume (visit profile directly).",
  },
  {
    platform: "CodeChef",
    handle: "charan70",
    url: "https://codechef.com/users/charan70",
    liveStatsAvailable: false,
    statsSource: "verified-link-only",
    note: "Verified profile link from resume (visit profile directly).",
  },
  {
    platform: "GeeksforGeeks",
    handle: "24b11az6df",
    url: "https://geeksforgeeks.org/profile/24b11az6df",
    liveStatsAvailable: false,
    statsSource: "verified-link-only",
    note: "Verified profile link from resume (visit profile directly).",
  },
];

export function CodingProfilesDashboard() {
  const [profiles, setProfiles] = useState<CodingProfileStatus[]>(INITIAL_PROFILES);
  const [loading, setLoading] = useState(false);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/coding-profiles");
      if (res.ok) {
        const json = (await res.json()) as { profiles?: CodingProfileStatus[] };
        if (json.profiles) setProfiles(json.profiles);
      }
    } catch {
      // Retain verified link fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  return (
    <section id="coding" data-section="coding" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
              DSA &amp; Competitive Programming
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Competitive Coding Dashboard
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Verified coding profiles from resume. Live metrics are displayed only when returned by permitted public APIs.
            </p>
          </div>
          <button
            type="button"
            onClick={loadProfiles}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs font-mono-code text-[#00FF88] hover:bg-emerald-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Syncing..." : "Refresh Live Stats"}</span>
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {profiles.map((p) => (
            <div
              key={p.platform}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 border border-emerald-500/20"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-xs font-semibold text-[#00FF88]">
                    <Code2 className="h-4 w-4 text-[#00F5FF]" />
                    {p.platform}
                  </span>
                  <span className="rounded-md bg-slate-900 border border-slate-800 px-2 py-0.5 font-mono-code text-[10px] text-slate-400">
                    @{p.handle}
                  </span>
                </div>

                {p.liveStatsAvailable ? (
                  <div className="rounded-xl bg-black/70 border border-emerald-500/25 p-3 font-mono-code text-xs space-y-1.5">
                    {p.totalSolved !== null && p.totalSolved !== undefined ? (
                      <p className="text-[#00FF88]">
                        Solved: <span className="text-white font-bold">{p.totalSolved}</span>
                      </p>
                    ) : null}
                    <div className="flex gap-3 text-[11px] text-slate-300">
                      {p.easySolved !== null && p.easySolved !== undefined ? (
                        <span>E: {p.easySolved}</span>
                      ) : null}
                      {p.mediumSolved !== null && p.mediumSolved !== undefined ? (
                        <span>M: {p.mediumSolved}</span>
                      ) : null}
                      {p.hardSolved !== null && p.hardSolved !== undefined ? (
                        <span>H: {p.hardSolved}</span>
                      ) : null}
                    </div>
                    {p.ranking ? (
                      <p className="text-[11px] text-cyan-300">Global Rank: #{p.ranking}</p>
                    ) : null}
                  </div>
                ) : (
                  <div className="rounded-xl bg-black/60 border border-slate-800 p-3 font-mono-code text-[11px] text-slate-400 space-y-1">
                    <p className="text-cyan-300 flex items-center gap-1.5">
                      <Terminal className="h-3 w-3 text-[#00FF88]" />
                      Verified Profile Active
                    </p>
                    <p className="leading-relaxed">{p.note}</p>
                  </div>
                )}
              </div>

              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/75 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:border-cyan-400/50 hover:text-white transition-colors"
              >
                <span>Open {p.platform}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
