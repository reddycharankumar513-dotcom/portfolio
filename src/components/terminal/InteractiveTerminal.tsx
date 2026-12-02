"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Maximize2, Minimize2, Terminal as TerminalIcon, X } from "lucide-react";
import {
  usePortfolioTheme,
  type PortfolioTheme,
} from "@/components/providers/PortfolioThemeProvider";
import type {
  Achievement,
  Certification,
  CodingProfileEntry,
  Education,
  Experience,
  Profile,
  Project,
  SkillItem,
  SocialLink,
} from "@/lib/schemas";

export interface TerminalDataBundle {
  profile: Profile;
  projects: Project[];
  skills: SkillItem[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  achievements: Achievement[];
  socialLinks: SocialLink[];
  codingProfiles: CodingProfileEntry[];
}

interface TerminalLine {
  id: string;
  kind: "cmd" | "output" | "error";
  content: React.ReactNode;
}

const COMMANDS = [
  "whoami",
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "certifications",
  "badges",
  "achievements",
  "coding",
  "coding --stats",
  "leetcode",
  "hackerrank",
  "codechef",
  "gfg",
  "geeksforgeeks",
  "contests",
  "contributions",
  "github",
  "linkedin",
  "resume",
  "contact",
  "socials",
  "help",
  "history",
  "clear",
  "theme",
  "date",
  "ls",
  "cat",
  "exit",
] as const;

const VIRTUAL_FILES: Record<string, string> = {
  "profile.txt": "Charan Kumar Reddy Kondavaripalli | B.Tech AI & ML | Aditya University | Anantapur, India",
  "resume.md": "Use 'resume' command or visit /resume to preview/download Charan_Kumar_Reddy_Resume_updated.pdf",
  "README.md": "Charan AI Portfolio OS — Interactive Developer Terminal. Type 'help' to inspect commands.",
  "vercel-projects.json": "Contains verified live Vercel & GitHub repository URLs. Type 'projects' to list them.",
};

export function InteractiveTerminal({
  data,
  isModal = false,
  onClose,
}: {
  data: TerminalDataBundle;
  isModal?: boolean;
  onClose?: () => void;
}) {
  const router = useRouter();
  const { setTheme, setTerminalOpen } = usePortfolioTheme();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [fullscreen, setFullscreen] = useState(false);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: "welcome",
      kind: "output",
      content: (
        <div className="space-y-1">
          <p className="text-[#00FF88] font-semibold">
            Charan Portfolio OS Terminal [Simulated Safe Shell]
          </p>
          <p className="text-slate-400">
            Connected to verified portfolio dataset ({data.projects.length} projects,{" "}
            {data.certifications.length} credentials, {data.skills.length} skills). Type{" "}
            <span className="text-[#00F5FF]">help</span> or click a quick command below.
          </p>
        </div>
      ),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const suggestion = useMemo(() => {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed) return "";
    return COMMANDS.find((c) => c.startsWith(trimmed) && c !== trimmed) ?? "";
  }, [input]);

  function pushLine(kind: TerminalLine["kind"], content: React.ReactNode) {
    setLines((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, kind, content }]);
  }

  function runCommand(rawCmd: string) {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const nextHistory = [...history, trimmed];
    setHistory(nextHistory);
    setHistoryIdx(-1);

    pushLine(
      "cmd",
      <span>
        <span className="text-cyan-400">visitor@charan-portfolio</span>
        <span className="text-slate-500">:~$</span> {trimmed}
      </span>
    );

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(" ").toLowerCase();

    switch (cmd) {
      case "help":
        pushLine(
          "output",
          <div className="space-y-2">
            <p className="text-cyan-300">Available commands:</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
              {COMMANDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => runCommand(c)}
                  className="text-left text-[#00FF88] hover:underline"
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="text-slate-400 text-xs">
              Tip: Press <kbd className="px-1 bg-slate-800 rounded">Tab</kbd> to autocomplete,{" "}
              <kbd className="px-1 bg-slate-800 rounded">↑/↓</kbd> for command history, or{" "}
              <code>theme &lt;hybrid|futuristic|terminal|glassmorphism|recruiter&gt;</code>.
            </p>
          </div>
        );
        break;

      case "whoami":
        pushLine(
          "output",
          <div className="space-y-0.5 text-xs sm:text-sm">
            <p className="text-[#00FF88]">Name: <span className="text-white">{data.profile.fullName}</span></p>
            <p className="text-[#00FF88]">Role: <span className="text-slate-200">AI/ML Engineering Student and Full-Stack Developer</span></p>
            <p className="text-[#00FF88]">University: <span className="text-slate-200">Aditya University</span></p>
            <p className="text-[#00FF88]">Graduation: <span className="text-slate-200">2028</span></p>
            <p className="text-[#00FF88]">Location: <span className="text-slate-200">{data.profile.location}</span></p>
          </div>
        );
        break;

      case "about":
        pushLine(
          "output",
          <div className="space-y-1.5">
            <p className="text-slate-200">{data.profile.summary}</p>
            <p className="text-cyan-300">Objective: {data.profile.careerObjective}</p>
          </div>
        );
        break;

      case "skills": {
        const grouped = new Map<string, string[]>();
        for (const s of data.skills) {
          const arr = grouped.get(s.category) ?? [];
          arr.push(s.name);
          grouped.set(s.category, arr);
        }
        pushLine(
          "output",
          <div className="space-y-1.5">
            {Array.from(grouped.entries()).map(([cat, list]) => (
              <div key={cat}>
                <span className="text-cyan-300 font-semibold">{cat}: </span>
                <span className="text-slate-300">{list.join(", ")}</span>
              </div>
            ))}
          </div>
        );
        break;
      }

      case "projects":
        pushLine(
          "output",
          <div className="space-y-2">
            <p className="text-cyan-300">
              Verified Projects ({data.projects.length} total):
            </p>
            <div className="space-y-1.5">
              {data.projects.map((p, idx) => (
                <div key={p.id} className="border-l-2 border-emerald-500/40 pl-2.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <Link
                      href={`/projects/${p.slug}`}
                      className="text-[#00FF88] font-semibold hover:underline"
                    >
                      {String(idx + 1).padStart(2, "0")}. {p.name}
                    </Link>
                    <span className="text-[11px] text-slate-400">[{p.category} · {p.status}]</span>
                    {p.liveUrl ? (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-300 hover:underline text-xs"
                      >
                        Live ↗
                      </a>
                    ) : null}
                    {p.githubUrl ? (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-300 hover:underline text-xs"
                      >
                        GitHub ↗
                      </a>
                    ) : null}
                  </div>
                  <p className="text-xs text-slate-400">{p.tagline}</p>
                </div>
              ))}
            </div>
          </div>
        );
        break;

      case "experience":
        pushLine(
          "output",
          <div className="space-y-2">
            {data.experience.map((e) => (
              <div key={e.id} className="border-l-2 border-cyan-400/50 pl-2.5">
                <p className="text-[#00FF88] font-semibold">
                  {e.position} — {e.organization}
                </p>
                <p className="text-xs text-cyan-300">
                  {e.startDate} – {e.endDate} · {e.location} · [{e.status}]
                </p>
                <ul className="list-disc list-inside text-xs text-slate-300 mt-1">
                  {e.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
        break;

      case "education":
        pushLine(
          "output",
          <div className="space-y-2">
            {data.education.map((ed) => (
              <div key={ed.id}>
                <p className="text-[#00FF88] font-semibold">
                  {ed.degree}{ed.specialization ? ` — ${ed.specialization}` : ""}
                </p>
                <p className="text-xs text-slate-300">
                  {ed.institution} ({ed.startDate} – {ed.endDate}) · {ed.score}
                </p>
              </div>
            ))}
          </div>
        );
        break;

      case "certifications":
        pushLine(
          "output",
          <div className="space-y-1">
            <p className="text-cyan-300">
              Verified Certifications &amp; Credentials ({data.certifications.length}):
            </p>
            {data.certifications.map((c) => (
              <p key={c.id} className="text-xs text-slate-300">
                <span className="text-[#00FF88]">•</span> {c.title}{" "}
                <span className="text-slate-400">— {c.organization} [{c.credentialType}]</span>
              </p>
            ))}
          </div>
        );
        break;

      case "badges": {
        const visualBadges = data.certifications.filter((c) => Boolean(c.badgeImage));
        pushLine(
          "output",
          <div className="space-y-2">
            <p className="text-cyan-300">
              Digital Badges ({visualBadges.length} verified badge files):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              {visualBadges.map((b) => (
                <Link
                  key={b.id}
                  href="/certifications"
                  className="flex items-center gap-2 rounded border border-emerald-500/25 bg-black/40 p-1.5 hover:border-cyan-400/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.badgeImage!}
                    alt={b.title}
                    className="h-7 w-7 rounded object-contain bg-white/5 p-0.5"
                  />
                  <div className="min-w-0">
                    <p className="text-[#00FF88] truncate">{b.title}</p>
                    <p className="text-[10px] text-slate-400 truncate">{b.organization}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );
        break;
      }

      case "achievements":
        pushLine(
          "output",
          <div className="space-y-1.5">
            {data.achievements.map((a) => (
              <div key={a.id}>
                <p className="text-[#00FF88] font-semibold">
                  ★ {a.title} <span className="text-xs text-slate-400">({a.organization})</span>
                </p>
                <p className="text-xs text-slate-300">{a.description}</p>
              </div>
            ))}
          </div>
        );
        break;

      case "github":
        pushLine(
          "output",
          <div>
            <p className="text-slate-300">
              GitHub:{" "}
              <a
                href={`https://github.com/${data.profile.githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline"
              >
                https://github.com/{data.profile.githubUsername}
              </a>
            </p>
            <Link href="/github" className="text-xs text-[#00FF88] hover:underline">
              → Open live GitHub Analytics Dashboard (/github)
            </Link>
          </div>
        );
        break;

      case "linkedin":
        pushLine(
          "output",
          <p className="text-slate-300">
            LinkedIn:{" "}
            <a
              href={data.profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-300 underline"
            >
              {data.profile.linkedinUrl}
            </a>
          </p>
        );
        break;

      case "coding": {
        if (arg === "--stats") {
          pushLine("output", <span className="text-cyan-300">Fetching live &amp; verified coding telemetry...</span>);
          fetch("/api/coding/summary")
            .then((r) => r.json())
            .then((summaryData: {
              summary?: {
                totalPlatforms: number;
                crossPlatformSolvedSum: number | null;
                publicRepositories: number;
                githubStars: number;
              };
              profiles?: CodingProfileEntry[];
            }) => {
              pushLine(
                "output",
                <div className="space-y-1.5 text-xs">
                  <p className="text-[#00FF88] font-semibold">
                    Unified Coding Telemetry ({summaryData.summary?.totalPlatforms ?? 6} platforms)
                  </p>
                  <p className="text-slate-300">
                    Cross-Platform Solved Sum:{" "}
                    <span className="text-cyan-300">
                      {summaryData.summary?.crossPlatformSolvedSum ?? "Unavailable (see live profiles)"}
                    </span>{" "}
                    · Public GitHub Repos:{" "}
                    <span className="text-[#00FF88]">{summaryData.summary?.publicRepositories ?? 0}</span>
                  </p>
                  {(summaryData.profiles ?? data.codingProfiles).map((cp) => (
                    <p key={cp.id} className="text-slate-300">
                      <span className="text-cyan-300">{cp.platform}</span> (@{cp.username}) [{cp.statsSource}] —{" "}
                      <a href={cp.profileUrl} target="_blank" rel="noopener noreferrer" className="text-[#00FF88] underline">
                        {cp.profileUrl}
                      </a>
                    </p>
                  ))}
                  <Link href="/coding-profiles" className="inline-block text-cyan-300 underline pt-1">
                    → Open Full Coding Profiles Dashboard (/coding-profiles)
                  </Link>
                </div>
              );
            })
            .catch(() => {
              pushLine("error", "Unable to reach /api/coding/summary right now.");
            });
          break;
        }
        pushLine(
          "output",
          <div className="space-y-1.5 text-xs">
            <p className="text-cyan-300 font-semibold">
              Verified Coding &amp; Developer Profiles ({data.codingProfiles.length}):
            </p>
            {data.codingProfiles.map((cp) => (
              <p key={cp.id} className="text-slate-300">
                <span className="text-[#00FF88]">{cp.platform}</span> (@{cp.username}):{" "}
                <a href={cp.profileUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline">
                  {cp.profileUrl}
                </a>
              </p>
            ))}
            <p className="text-slate-400 pt-1">
              Tip: Run <code>coding --stats</code> for live telemetry or visit{" "}
              <Link href="/coding-profiles" className="text-[#00FF88] underline">/coding-profiles</Link>.
            </p>
          </div>
        );
        break;
      }

      case "contests": {
        const contestPlatforms = data.codingProfiles.filter((cp) =>
          ["leetcode", "codechef"].includes(cp.id)
        );
        pushLine(
          "output",
          <div className="space-y-1.5 text-xs">
            <p className="text-cyan-300 font-semibold">Contest Profiles:</p>
            {contestPlatforms.map((cp) => (
              <p key={cp.id} className="text-slate-300">
                <span className="text-[#00FF88]">{cp.platform}</span> (@{cp.username}): Rating:{" "}
                <span className="text-amber-300">{cp.stats.contestRating ?? "See live profile"}</span> ·{" "}
                <a href={cp.profileUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline">
                  {cp.profileUrl}
                </a>
              </p>
            ))}
            <Link href="/coding-profiles" className="inline-block text-[#00FF88] underline">
              → Inspect Contest Telemetry (/coding-profiles)
            </Link>
          </div>
        );
        break;
      }

      case "contributions": {
        const gh = data.codingProfiles.find((cp) => cp.id === "github");
        pushLine(
          "output",
          <div className="space-y-1 text-xs">
            <p className="text-[#00FF88] font-semibold">
              GitHub Contributions &amp; Repositories (@{gh?.username ?? data.profile.githubUsername})
            </p>
            <p className="text-slate-300">
              Verified Public Repositories: {gh?.stats.publicRepos ?? data.projects.filter((p) => p.githubUrl).length}
            </p>
            <div className="flex gap-4 pt-1">
              <Link href="/github" className="text-cyan-300 underline">→ GitHub Dashboard (/github)</Link>
              <Link href="/coding-profiles" className="text-[#00FF88] underline">→ Coding Analytics (/coding-profiles)</Link>
            </div>
          </div>
        );
        break;
      }

      case "leetcode":
      case "hackerrank":
      case "codechef":
      case "gfg":
      case "geeksforgeeks": {
        const lookupId = cmd === "gfg" ? "geeksforgeeks" : cmd;
        const cp = data.codingProfiles.find((p) => p.id === lookupId);
        if (cp) {
          pushLine(
            "output",
            <div className="space-y-1 text-xs">
              <p className="text-slate-300">
                <span className="text-[#00FF88] font-semibold">{cp.platform}</span> (@{cp.username}):{" "}
                <a
                  href={cp.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-300 underline"
                >
                  {cp.profileUrl}
                </a>
              </p>
              <p className="text-slate-400">
                Source: {cp.statsSource} · Solved: {cp.stats.totalSolved ?? "See live dashboard"}
              </p>
              <Link href="/coding-profiles" className="text-xs text-[#00FF88] hover:underline">
                → Open Coding Profiles Dashboard (/coding-profiles)
              </Link>
            </div>
          );
        }
        break;
      }

      case "contact":
        pushLine(
          "output",
          <div className="space-y-1">
            <p className="text-slate-300">
              Email:{" "}
              <a href={`mailto:${data.profile.email}`} className="text-cyan-300 underline">
                {data.profile.email}
              </a>
            </p>
            <p className="text-slate-400">Location: {data.profile.location}</p>
            <Link href="/contact" className="text-xs text-[#00FF88] hover:underline">
              → Open Contact Form (/contact)
            </Link>
          </div>
        );
        break;

      case "resume": {
        const a = document.createElement("a");
        a.href = data.profile.resumeUrl;
        a.download = "";
        a.click();
        pushLine(
          "output",
          <div>
            <p className="text-[#00FF88]">
              Initiated download for {data.profile.resumeVersion}...
            </p>
            <Link href="/resume" className="text-xs text-cyan-300 hover:underline">
              → Open Interactive Resume Preview (/resume)
            </Link>
          </div>
        );
        break;
      }

      case "socials":
        pushLine(
          "output",
          <div className="space-y-1">
            {data.socialLinks.map((s) => (
              <p key={s.id} className="text-xs">
                <span className="text-cyan-300">{s.platform}:</span>{" "}
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00FF88] hover:underline"
                >
                  {s.url}
                </a>
              </p>
            ))}
          </div>
        );
        break;

      case "history":
        pushLine(
          "output",
          <div className="space-y-0.5 text-xs text-slate-300">
            {nextHistory.map((h, i) => (
              <p key={`${h}-${i}`}>
                <span className="text-slate-500 mr-2">{i + 1}</span>
                {h}
              </p>
            ))}
          </div>
        );
        break;

      case "clear":
        setLines([]);
        break;

      case "date":
        pushLine("output", <span className="text-slate-300">{new Date().toString()}</span>);
        break;

      case "ls":
        pushLine(
          "output",
          <div className="flex flex-wrap gap-4 text-cyan-300 text-xs">
            {Object.keys(VIRTUAL_FILES).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => runCommand(`cat ${f}`)}
                className="hover:underline"
              >
                {f}
              </button>
            ))}
          </div>
        );
        break;

      case "cat": {
        const fileKey = Object.keys(VIRTUAL_FILES).find((k) => k.toLowerCase() === arg);
        if (!arg) {
          pushLine("error", "Usage: cat <filename> (try 'ls' to list simulated portfolio files)");
        } else if (fileKey) {
          pushLine("output", <span className="text-slate-300">{VIRTUAL_FILES[fileKey]}</span>);
        } else {
          pushLine("error", `cat: ${args.join(" ")}: No such simulated file`);
        }
        break;
      }

      case "theme": {
        const valid: PortfolioTheme[] = ["hybrid", "futuristic", "terminal", "glassmorphism", "recruiter"];
        if (valid.includes(arg as PortfolioTheme)) {
          setTheme(arg as PortfolioTheme);
          pushLine("output", <span className="text-[#00FF88]">Theme switched to &quot;{arg}&quot;.</span>);
        } else {
          pushLine(
            "output",
            <span className="text-slate-300">
              Usage: theme &lt;{valid.join(" | ")}&gt;
            </span>
          );
        }
        break;
      }

      case "exit":
        if (isModal) {
          setTerminalOpen(false);
          onClose?.();
        } else {
          router.push("/");
        }
        break;

      default:
        pushLine(
          "error",
          <span>
            Command not found: <span className="text-rose-300">{cmd}</span>. Type{" "}
            <button
              type="button"
              onClick={() => runCommand("help")}
              className="text-[#00FF88] underline"
            >
              help
            </button>{" "}
            for available commands.
          </span>
        );
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      const val = input;
      setInput("");
      runCommand(val);
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (suggestion) setInput(suggestion);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === "Escape" && isModal) {
      setTerminalOpen(false);
      onClose?.();
    }
  }

  const quickCommands = ["help", "whoami", "projects", "skills", "badges", "experience", "resume", "clear"];

  return (
    <div
      className={`glass-panel flex flex-col overflow-hidden rounded-2xl border border-emerald-500/35 shadow-[0_0_50px_rgba(0,255,136,0.12)] ${
        fullscreen
          ? "fixed inset-3 z-[90]"
          : isModal
          ? "h-[78vh] w-full max-w-4xl"
          : "h-[540px] w-full"
      }`}
      onClick={() => inputRef.current?.focus()}
    >
      {/* macOS-style title bar */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-black/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Close terminal"
            onClick={() => {
              if (isModal) {
                setTerminalOpen(false);
                onClose?.();
              } else {
                setFullscreen(false);
              }
            }}
            className="h-3 w-3 rounded-full bg-rose-500 hover:opacity-80"
          />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <button
            type="button"
            aria-label="Toggle fullscreen terminal"
            onClick={() => setFullscreen((v) => !v)}
            className="h-3 w-3 rounded-full bg-emerald-500 hover:opacity-80"
          />
          <div className="ml-3 flex items-center gap-1.5 font-mono-code text-xs text-slate-300">
            <TerminalIcon className="h-3.5 w-3.5 text-[#00FF88]" />
            <span>visitor@charan-portfolio: ~</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          {isModal ? (
            <button
              type="button"
              onClick={() => {
                setTerminalOpen(false);
                onClose?.();
              }}
              aria-label="Close modal"
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Quick command bar */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800/80 bg-black/90 px-4 py-2">
        {quickCommands.map((qc) => (
          <button
            key={qc}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(qc);
            }}
            className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono-code text-[11px] text-[#00FF88] hover:bg-emerald-500/20"
          >
            {qc}
          </button>
        ))}
      </div>

      {/* Terminal body */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-black/95 p-4 font-mono-code text-xs sm:text-sm text-[#00FF88] space-y-3"
      >
        {lines.map((line) => (
          <div
            key={line.id}
            className={
              line.kind === "error"
                ? "text-rose-400"
                : line.kind === "cmd"
                ? "text-slate-100"
                : "text-[#00FF88]"
            }
          >
            {line.content}
          </div>
        ))}
      </div>

      {/* Prompt input */}
      <div className="flex items-center gap-2 border-t border-slate-800 bg-black px-4 py-3 font-mono-code text-xs sm:text-sm">
        <span className="text-cyan-400 shrink-0">visitor@charan-portfolio:~$</span>
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command (help, projects, skills, badges, resume)..."
            aria-label="Terminal command input"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent text-[#00FF88] placeholder:text-slate-600 focus:outline-none"
          />
          {suggestion ? (
            <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[11px] text-slate-500">
              Tab → {suggestion}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => {
            const val = input;
            setInput("");
            runCommand(val);
          }}
          className="rounded bg-emerald-500/20 px-2.5 py-1 text-xs text-[#00FF88] hover:bg-emerald-500/30 sm:hidden"
        >
          Run
        </button>
      </div>
    </div>
  );
}
