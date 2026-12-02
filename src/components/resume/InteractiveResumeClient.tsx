"use client";

import React, { useState } from "react";
import { Download, Eye, FileText, Maximize2, Minimize2, Printer } from "lucide-react";
import { ProfileFrame } from "@/components/common/ProfileFrame";
import type { TerminalDataBundle } from "@/components/terminal/InteractiveTerminal";

export function InteractiveResumeClient({ data }: { data: TerminalDataBundle }) {
  const [viewMode, setViewMode] = useState<"interactive" | "pdf">("interactive");
  const [fullscreenPdf, setFullscreenPdf] = useState(false);

  const trackDownload = () => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "resume_download", target: "resume-page" }),
    }).catch(() => {});
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Toolbar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <p className="font-mono-code text-xs text-[#00FF88]">
            {data.profile.resumeVersion} · Last Updated: {data.profile.resumeLastUpdated}
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Interactive Public Resume
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Privacy-screened public view (home postal code &amp; personal phone omitted) + original PDF download.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("interactive")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border ${
              viewMode === "interactive"
                ? "border-cyan-400/50 bg-cyan-400/15 text-[#00F5FF]"
                : "border-slate-700 bg-slate-900/70 text-slate-300"
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Interactive View
          </button>

          <button
            type="button"
            onClick={() => setViewMode("pdf")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border ${
              viewMode === "pdf"
                ? "border-cyan-400/50 bg-cyan-400/15 text-[#00F5FF]"
                : "border-slate-700 bg-slate-900/70 text-slate-300"
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Embedded PDF
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs text-slate-200 hover:border-cyan-400/50"
          >
            <Printer className="h-3.5 w-3.5" /> Print Public Resume
          </button>

          <a
            href={data.profile.resumeUrl}
            download
            onClick={trackDownload}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-slate-950 hover:opacity-95"
          >
            <Download className="h-3.5 w-3.5" /> Download Original PDF
          </a>
        </div>
      </div>

      {viewMode === "pdf" ? (
        <div
          className={`glass-panel rounded-2xl overflow-hidden border border-cyan-400/30 ${
            fullscreenPdf ? "fixed inset-4 z-[90] flex flex-col" : ""
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-2.5">
            <span className="font-mono-code text-xs text-slate-300">
              {data.profile.resumeUrl}
            </span>
            <button
              type="button"
              onClick={() => setFullscreenPdf((v) => !v)}
              className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-white"
            >
              {fullscreenPdf ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{fullscreenPdf ? "Exit Fullscreen" : "Fullscreen"}</span>
            </button>
          </div>
          <iframe
            src={data.profile.resumeUrl}
            title="Charan Kumar Reddy Resume PDF"
            className={`w-full bg-white ${fullscreenPdf ? "flex-1" : "h-[780px]"}`}
          />
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-6 sm:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-800 pb-6">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                {data.profile.fullName}
              </h2>
              <p className="text-sm font-medium text-[#00F5FF]">{data.profile.title}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                <span>{data.profile.location}</span>
                <a href={`mailto:${data.profile.email}`} className="text-cyan-300 hover:underline">
                  {data.profile.email}
                </a>
                <a
                  href={`https://github.com/${data.profile.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-300 hover:underline"
                >
                  github.com/{data.profile.githubUsername}
                </a>
                <a
                  href={data.profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-300 hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            </div>
            <ProfileFrame src={data.profile.profileImage} alt={data.profile.fullName} size="sm" />
          </div>

          {/* Summary */}
          <div className="space-y-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
              Professional Summary
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">{data.profile.summary}</p>
          </div>

          {/* Education */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
              Education
            </h3>
            <div className="space-y-2.5">
              {data.education.map((ed) => (
                <div key={ed.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                  <div>
                    <p className="font-semibold text-white">
                      {ed.institution} — <span className="text-cyan-300">{ed.degree}{ed.specialization ? ` (${ed.specialization})` : ""}</span>
                    </p>
                    <p className="text-xs text-slate-400">{ed.score}</p>
                  </div>
                  <span className="font-mono-code text-xs text-slate-400">
                    {ed.startDate} – {ed.endDate}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
              Experience &amp; Leadership
            </h3>
            <div className="space-y-4">
              {data.experience.map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <p className="font-semibold text-white text-sm">
                      {exp.position} · <span className="text-cyan-300">{exp.organization}</span>
                    </p>
                    <span className="font-mono-code text-xs text-slate-400">
                      {exp.startDate} – {exp.endDate}
                    </span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5">
                    {exp.responsibilities.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-2.5">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
              Technical Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {data.skills.map((s) => (
                <span
                  key={s.id}
                  className="rounded-md border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200"
                >
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          {/* Key Projects */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
              Selected Projects ({data.projects.length} Verified)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {data.projects.slice(0, 12).map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 space-y-1">
                  <p className="font-semibold text-sm text-white">{p.name}</p>
                  <p className="text-xs text-slate-400 line-clamp-2">{p.tagline}</p>
                  <p className="font-mono-code text-[10px] text-cyan-300">
                    {p.techStack.slice(0, 4).join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications & Achievements */}
          <div className="grid gap-6 sm:grid-cols-2 pt-2 border-t border-slate-800">
            <div className="space-y-2">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
                Certifications ({data.certifications.length})
              </h3>
              <ul className="space-y-1 text-xs text-slate-300">
                {data.certifications.slice(0, 10).map((c) => (
                  <li key={c.id}>• {c.title} ({c.organization})</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-purple-300">
                Achievements &amp; Coding Profiles
              </h3>
              <ul className="space-y-1 text-xs text-slate-300">
                {data.achievements.map((a) => (
                  <li key={a.id}>• {a.title}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
