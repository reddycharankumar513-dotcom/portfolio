"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Binary,
  Bot,
  Box,
  Braces,
  Brain,
  Cloud,
  Code2,
  Coffee,
  Cpu,
  Database,
  Eye,
  Flame,
  GitBranch,
  GitMerge,
  Layers,
  Layout,
  LineChart,
  MessageSquare,
  Monitor,
  Network,
  Palette,
  PieChart,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Table,
  Terminal,
  Webhook,
} from "lucide-react";
import type { Project, SkillItem } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.ReactNode> = {
  code: <Code2 className="h-4 w-4" />,
  coffee: <Coffee className="h-4 w-4" />,
  cpu: <Cpu className="h-4 w-4" />,
  braces: <Braces className="h-4 w-4" />,
  database: <Database className="h-4 w-4" />,
  smartphone: <Smartphone className="h-4 w-4" />,
  sparkles: <Sparkles className="h-4 w-4" />,
  bot: <Bot className="h-4 w-4" />,
  "message-square": <MessageSquare className="h-4 w-4" />,
  network: <Network className="h-4 w-4" />,
  brain: <Brain className="h-4 w-4" />,
  eye: <Eye className="h-4 w-4" />,
  "bar-chart": <BarChart3 className="h-4 w-4" />,
  table: <Table className="h-4 w-4" />,
  "line-chart": <LineChart className="h-4 w-4" />,
  "pie-chart": <PieChart className="h-4 w-4" />,
  layout: <Layout className="h-4 w-4" />,
  palette: <Palette className="h-4 w-4" />,
  monitor: <Monitor className="h-4 w-4" />,
  server: <Server className="h-4 w-4" />,
  webhook: <Webhook className="h-4 w-4" />,
  shield: <Shield className="h-4 w-4" />,
  "git-branch": <GitBranch className="h-4 w-4" />,
  layers: <Layers className="h-4 w-4" />,
  flame: <Flame className="h-4 w-4" />,
  "git-merge": <GitMerge className="h-4 w-4" />,
  terminal: <Terminal className="h-4 w-4" />,
  cloud: <Cloud className="h-4 w-4" />,
  binary: <Binary className="h-4 w-4" />,
  box: <Box className="h-4 w-4" />,
};

export function SkillsBentoSection({
  skills,
  projects,
}: {
  skills: SkillItem[];
  projects: Project[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [search, setSearch] = useState("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(skills.map((s) => s.category)))],
    [skills]
  );

  const projectById = useMemo(() => {
    const map = new Map<string, Project>();
    for (const p of projects) {
      map.set(p.id, p);
      map.set(p.slug, p);
    }
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return skills.filter((s) => {
      if (selectedCategory !== "All" && s.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [skills, selectedCategory, search]);

  return (
    <section id="skills" data-section="skills" className="px-4 py-20 sm:px-6 bg-[#070818]/60">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
              02 // Verified Technical Arsenal
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Technical Skills Bento Grid
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Extracted from verified resumes, certifications, and shipped projects — without arbitrary proficiency bars.
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter skills..."
            aria-label="Filter technical skills"
            className="glass-panel w-full md:w-64 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-medium transition-all",
                selectedCategory === cat
                  ? "bg-cyan-400/20 text-[#00F5FF] border border-cyan-400/40 shadow-[0_0_15px_rgba(0,245,255,0.2)]"
                  : "glass-panel text-slate-300 hover:text-white"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Bento Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((skill, idx) => {
            const linkedProjects = skill.relatedProjects
              .map((id) => projectById.get(id))
              .filter((p): p is Project => Boolean(p));

            return (
              <div
                key={skill.id}
                className={cn(
                  "glass-card rounded-2xl p-5 flex flex-col justify-between gap-3",
                  idx === 0 && selectedCategory === "All" && !search ? "sm:col-span-2" : ""
                )}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 border border-cyan-400/30 text-[#00F5FF]">
                      {ICON_MAP[skill.iconKey] ?? <Code2 className="h-4 w-4" />}
                    </div>
                    <span className="rounded-md bg-slate-900/90 border border-slate-800 px-2 py-0.5 font-mono-code text-[10px] text-purple-300">
                      {skill.category}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-white">{skill.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{skill.description}</p>
                </div>

                {linkedProjects.length > 0 ? (
                  <div className="pt-2 border-t border-slate-800/70 flex flex-wrap gap-1.5">
                    {linkedProjects.slice(0, 2).map((p) => (
                      <Link
                        key={p.id}
                        href={`/projects/${p.slug}`}
                        className="rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-mono-code text-[#00FF88] hover:bg-emerald-500/20 truncate max-w-[170px]"
                      >
                        ↗ {p.name}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
