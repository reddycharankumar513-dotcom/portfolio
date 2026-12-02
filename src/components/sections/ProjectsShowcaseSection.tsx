"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, ExternalLink, FolderGit2, Github, Search, Sparkles } from "lucide-react";
import type { Project } from "@/lib/schemas";
import { cn } from "@/lib/utils";

function ProjectTiltCard({ project }: { project: Project }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [copied, setCopied] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 6, ry: x * 6 });
  };

  const handleCopyUrl = async () => {
    const targetUrl =
      project.liveUrl ??
      project.githubUrl ??
      `${window.location.origin}/projects/${project.slug}`;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const statusStyle =
    project.status === "Live"
      ? "border-emerald-400/40 bg-emerald-500/15 text-[#00FF88]"
      : project.status === "Deployment Error"
      ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
      : "border-cyan-400/35 bg-cyan-500/10 text-cyan-300";

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200"
    >
      {/* Visual Preview Banner */}
      <Link
        href={`/projects/${project.slug}`}
        className="block relative h-44 w-full overflow-hidden bg-slate-950 border-b border-slate-800/80 group"
      >
        {project.screenshot ? (
          <Image
            src={project.screenshot}
            alt={`${project.name} preview`}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="h-full w-full cyber-grid-bg p-5 flex flex-col justify-between bg-gradient-to-br from-[#081226] via-[#09081b] to-[#050510]">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[11px] text-[#00F5FF]">
                {project.category}
              </span>
              <FolderGit2 className="h-4 w-4 text-purple-400" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-white line-clamp-1">
                {project.name}
              </p>
              <p className="font-mono-code text-[11px] text-slate-400 line-clamp-1 mt-1">
                {project.techStack.slice(0, 4).join(" · ")}
              </p>
            </div>
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {project.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-600/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow">
              <Sparkles className="h-2.5 w-2.5" /> Featured
            </span>
          ) : null}
          <span className={cn("rounded-full border px-2.5 py-0.5 font-mono-code text-[10px]", statusStyle)}>
            {project.status}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code text-slate-400">
            <span>{project.category}</span>
            <span>{project.year}</span>
          </div>
          <Link href={`/projects/${project.slug}`} className="block">
            <h3 className="font-heading text-lg font-bold text-slate-100 hover:text-[#00F5FF] transition-colors">
              {project.name}
            </h3>
          </Link>
          <p className="text-xs sm:text-sm text-slate-400 line-clamp-3 leading-relaxed">
            {project.description}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-slate-700/80 bg-slate-900/70 px-2 py-0.5 font-mono-code text-[10px] text-cyan-200"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Card Actions: View Live Project, View Source Code, Explore Project Details, Copy Project URL */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  fetch("/api/analytics", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type: "live_project_click", target: project.slug }),
                  }).catch(() => {});
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:opacity-90"
              >
                <ExternalLink className="h-3 w-3" />
                <span>View Live Project</span>
              </a>
            ) : null}

            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  fetch("/api/analytics", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type: "github_click", target: project.slug }),
                  }).catch(() => {});
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300"
              >
                <Github className="h-3 w-3" />
                <span>View Source Code</span>
              </a>
            ) : null}

            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1.5 text-[11px] font-medium text-cyan-200 hover:bg-cyan-400/20"
            >
              <span>Explore Project Details</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>

            <button
              type="button"
              onClick={handleCopyUrl}
              title="Copy Project URL"
              aria-label={`Copy URL for ${project.name}`}
              className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1.5 text-[11px] font-mono-code text-slate-300 hover:border-emerald-400/40 hover:text-[#00FF88]"
            >
              {copied ? <Check className="h-3 w-3 text-[#00FF88]" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? "Copied" : "Copy URL"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsShowcaseSection({
  projects,
  previewLimit,
}: {
  projects: Project[];
  previewLimit?: number;
}) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "live" | "name">("featured");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = projects.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortBy === "featured") {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
    } else if (sortBy === "live") {
      list = [...list].sort(
        (a, b) => Number(Boolean(b.liveUrl)) - Number(Boolean(a.liveUrl)) || a.order - b.order
      );
    } else {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    if (previewLimit && !q && category === "All") {
      return list.slice(0, previewLimit);
    }
    return list;
  }, [projects, category, search, sortBy, previewLimit]);

  return (
    <section id="projects" data-section="projects" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
              03 // Verified Deployments &amp; Repositories
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Projects Showcase ({projects.length})
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Sourced directly from verified Vercel deployment records, GitHub repositories, and resume engineering work.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects or stack..."
                aria-label="Search projects"
                className="glass-panel rounded-xl pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "live" | "name")}
              aria-label="Sort projects"
              className="glass-panel rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              <option value="featured" className="bg-slate-900">Featured First</option>
              <option value="live" className="bg-slate-900">Live Deployed First</option>
              <option value="name" className="bg-slate-900">Alphabetical</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-medium transition-all",
                category === cat
                  ? "bg-purple-500/25 text-purple-200 border border-purple-400/50"
                  : "glass-panel text-slate-300 hover:text-white"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
            No projects matched your search filter.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectTiltCard key={project.id} project={project} />
            ))}
          </div>
        )}

        {previewLimit && projects.length > previewLimit ? (
          <div className="flex justify-center pt-4">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-6 py-3 text-sm font-semibold text-[#00F5FF] hover:bg-cyan-400/20 transition-colors"
            >
              <span>View All {projects.length} Projects</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
