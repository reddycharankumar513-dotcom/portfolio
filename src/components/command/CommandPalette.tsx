"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FolderGit2,
  Palette,
  Search,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import {
  usePortfolioTheme,
  type PortfolioTheme,
} from "@/components/providers/PortfolioThemeProvider";
import type { TerminalDataBundle } from "@/components/terminal/InteractiveTerminal";

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  group: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandPalette({ data }: { data: TerminalDataBundle }) {
  const router = useRouter();
  const {
    commandOpen,
    setCommandOpen,
    setTerminalOpen,
    setAssistantOpen,
    setTheme,
  } = usePortfolioTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!commandOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [commandOpen]);

  const allCommands = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      { label: "Home", href: "/" },
      { label: "About Me", href: "/about" },
      { label: "Technical Skills", href: "/skills" },
      { label: "Projects Showcase", href: "/projects" },
      { label: "Experience Timeline", href: "/experience" },
      { label: "Education", href: "/education" },
      { label: "Certifications & Badges", href: "/certifications" },
      { label: "Coding Profiles & Analytics", href: "/coding-profiles" },
      { label: "Achievements & Leadership", href: "/achievements" },
      { label: "GitHub Dashboard", href: "/github" },
      { label: "Interactive Terminal Page", href: "/terminal" },
      { label: "Interactive Resume", href: "/resume" },
      { label: "Contact Me", href: "/contact" },
      { label: "Admin Dashboard", href: "/admin/dashboard" },
    ].map((n) => ({
      id: `nav-${n.href}`,
      title: n.label,
      subtitle: n.href,
      group: "Navigation",
      icon: <Compass className="h-4 w-4 text-cyan-400" />,
      action: () => {
        router.push(n.href);
        setCommandOpen(false);
      },
    }));

    const quickActions: CommandItem[] = [
      {
        id: "action-terminal",
        title: "Open Interactive Terminal",
        subtitle: "Simulated developer shell (Ctrl+`)",
        group: "Quick Actions",
        icon: <Terminal className="h-4 w-4 text-[#00FF88]" />,
        action: () => {
          setCommandOpen(false);
          setTerminalOpen(true);
        },
      },
      {
        id: "action-ai",
        title: "Open AI Portfolio Assistant",
        subtitle: "Ask verified questions about Charan",
        group: "Quick Actions",
        icon: <Sparkles className="h-4 w-4 text-purple-400" />,
        action: () => {
          setCommandOpen(false);
          setAssistantOpen(true);
        },
      },
      {
        id: "action-resume",
        title: "Download Resume PDF",
        subtitle: data.profile.resumeVersion,
        group: "Quick Actions",
        icon: <Download className="h-4 w-4 text-cyan-300" />,
        action: () => {
          const a = document.createElement("a");
          a.href = data.profile.resumeUrl;
          a.download = "";
          a.click();
          setCommandOpen(false);
        },
      },
      {
        id: "action-github",
        title: "Open GitHub Profile",
        subtitle: `github.com/${data.profile.githubUsername}`,
        group: "Quick Actions",
        icon: <ExternalLink className="h-4 w-4 text-slate-300" />,
        action: () => {
          window.open(`https://github.com/${data.profile.githubUsername}`, "_blank", "noopener,noreferrer");
          setCommandOpen(false);
        },
      },
      {
        id: "action-linkedin",
        title: "Open LinkedIn Profile",
        subtitle: "Verified LinkedIn profile",
        group: "Quick Actions",
        icon: <ExternalLink className="h-4 w-4 text-blue-400" />,
        action: () => {
          window.open(data.profile.linkedinUrl, "_blank", "noopener,noreferrer");
          setCommandOpen(false);
        },
      },
    ];

    const themeItems: CommandItem[] = (
      ["hybrid", "futuristic", "terminal", "glassmorphism", "recruiter"] as PortfolioTheme[]
    ).map((t) => ({
      id: `theme-${t}`,
      title: `Switch Theme: ${t}`,
      subtitle: "Apply visual mode immediately",
      group: "Themes",
      icon: <Palette className="h-4 w-4 text-purple-300" />,
      action: () => {
        setTheme(t);
        setCommandOpen(false);
      },
    }));

    const projectItems: CommandItem[] = data.projects.map((p) => ({
      id: `proj-${p.id}`,
      title: p.name,
      subtitle: `${p.category} · ${p.techStack.slice(0, 3).join(", ")}`,
      group: "Projects",
      icon: <FolderGit2 className="h-4 w-4 text-[#00F5FF]" />,
      action: () => {
        router.push(`/projects/${p.slug}`);
        setCommandOpen(false);
      },
    }));

    const certItems: CommandItem[] = data.certifications.map((c) => ({
      id: `cert-${c.id}`,
      title: c.title,
      subtitle: `${c.organization} · ${c.credentialType}`,
      group: "Certifications",
      icon: <Award className="h-4 w-4 text-amber-300" />,
      action: () => {
        router.push("/certifications");
        setCommandOpen(false);
      },
    }));

    const skillItems: CommandItem[] = data.skills.map((s) => ({
      id: `skill-${s.id}`,
      title: s.name,
      subtitle: s.category,
      group: "Skills",
      icon: <Code2 className="h-4 w-4 text-[#00FF88]" />,
      action: () => {
        router.push("/skills");
        setCommandOpen(false);
      },
    }));

    return [...quickActions, ...navItems, ...projectItems, ...certItems, ...skillItems, ...themeItems];
  }, [data, router, setAssistantOpen, setCommandOpen, setTerminalOpen, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCommands.slice(0, 14);
    const terms = q.split(/\s+/);
    return allCommands
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.group}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 18);
  }, [allCommands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 backdrop-blur-md pt-20 px-4"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="glass-panel w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-cyan-400/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
          <Search className="h-4 w-4 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setCommandOpen(false);
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && filtered[selectedIndex]) {
                e.preventDefault();
                filtered[selectedIndex].action();
              }
            }}
            placeholder="Search projects, skills, certifications, routes, or actions..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            aria-label="Close search"
            className="text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No matching commands, projects, or credentials found.
            </p>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  idx === selectedIndex
                    ? "bg-cyan-400/15 border border-cyan-400/30"
                    : "hover:bg-white/5 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0">{item.icon}</div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100 truncate">{item.title}</p>
                    <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-slate-800/90 px-2 py-0.5 font-mono-code text-[10px] text-slate-400">
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
