"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  FolderGit2,
  Github,
  LayoutGrid,
  Pause,
  Play,
} from "lucide-react";
import { Tilt3D } from "@/components/common/Tilt3D";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import type { Project } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function SelectedWorkShowcase({ projects }: { projects: Project[] }) {
  const { reducedMotion, isRecruiterMode } = usePortfolioTheme();
  const [category, setCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"editorial" | "grid">("editorial");
  const [autoSlide, setAutoSlide] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filtered = useMemo(() => {
    const list =
      category === "All"
        ? [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
        : projects.filter((p) => p.category === category);
    return list;
  }, [projects, category]);

  useEffect(() => {
    setActiveIdx(0);
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }
  }, [category, viewMode]);

  // Smooth, slow automatic horizontal glide for desktop editorial showcase
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (!autoSlide || isPaused || viewMode !== "editorial" || reducedMotion || isRecruiterMode) return;
    if (typeof window === "undefined" || window.innerWidth < 1024 || filtered.length <= 1) return;

    let rafId = 0;
    let lastTime = performance.now();
    // Fractional accumulator so sub-pixel slow speed works cleanly across high-DPI browsers
    let carry = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll > 0) {
        carry += dt * 32; // ~32px/sec calm cinematic crawl
        if (carry >= 1) {
          const step = Math.floor(carry);
          carry -= step;
          if (track.scrollLeft + step >= maxScroll - 2) {
            track.scrollLeft = 0;
          } else {
            track.scrollLeft += step;
          }
          const progress = track.scrollLeft / maxScroll;
          const idx = Math.min(filtered.length - 1, Math.round(progress * (filtered.length - 1)));
          setActiveIdx((prev) => (prev === idx ? prev : idx));
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSlide, isPaused, viewMode, reducedMotion, isRecruiterMode, filtered.length]);

  const handleCopy = async (project: Project) => {
    const url =
      project.liveUrl ??
      project.githubUrl ??
      `${window.location.origin}/projects/${project.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(project.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const scrollToCard = (idx: number) => {
    const clamped = Math.max(0, Math.min(filtered.length - 1, idx));
    setActiveIdx(clamped);
    const card = trackRef.current?.children[clamped] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  const useStandardGrid = viewMode === "grid" || isRecruiterMode;

  return (
    <section
      id="projects"
      data-chapter="projects"
      className="bg-[#050505] border-t border-white/10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-6 sm:px-6 lg:px-10 space-y-6">
        {/* Header + Dynamic 01 / TOTAL Dot-Matrix Counter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00E5FF]">
              03 — SELECTED WORK ({filtered.length} VERIFIED)
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5F5F0] mt-1">
              Selected{" "}
              <span className="font-serif-editorial italic font-normal lowercase text-[#00E5FF]">
                work &amp; systems
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="dot-matrix-counter border border-white/15 bg-[#101014] px-3.5 py-2 font-mono-code text-sm">
              <span className="text-[#00E5FF] font-bold">
                {String(activeIdx + 1).padStart(2, "0")}
              </span>
              <span className="text-zinc-500 mx-1">/</span>
              <span className="text-zinc-300">{String(filtered.length).padStart(2, "0")}</span>
            </div>

            {!isRecruiterMode ? (
              <>
                {viewMode === "editorial" ? (
                  <button
                    type="button"
                    onClick={() => setAutoSlide((v) => !v)}
                    className={cn(
                      "inline-flex items-center gap-1.5 border px-3 py-2 font-mono-code text-xs transition-colors",
                      autoSlide
                        ? "border-[#00FF88]/50 bg-[#00FF88]/10 text-[#00FF88] hover:bg-[#00FF88]/20"
                        : "border-white/20 bg-[#101014] text-zinc-300 hover:border-[#00E5FF]"
                    )}
                    aria-label={autoSlide ? "Pause automatic project sliding" : "Resume automatic project sliding"}
                  >
                    {autoSlide ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{autoSlide ? "Auto-Slide: ON" : "Auto-Slide: PAUSED"}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setViewMode((v) => (v === "editorial" ? "grid" : "editorial"))}
                  className="inline-flex items-center gap-1.5 border border-white/20 bg-[#101014] px-3.5 py-2 font-mono-code text-xs text-zinc-200 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>{viewMode === "editorial" ? "Grid View" : "Viewfinder Mode"}</span>
                </button>
              </>
            ) : null}

            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 bg-[#F5F5F0] px-4 py-2 font-mono-code text-xs font-semibold uppercase text-[#050505] hover:bg-[#00E5FF]"
            >
              <span>All {projects.length} Projects</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Segmented Dash Progress Bar */}
        <div className="flex gap-1" aria-hidden="true">
          {filtered.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => scrollToCard(idx)}
              aria-label={`Jump to project ${idx + 1}: ${p.name}`}
              className={cn(
                "h-1.5 flex-1 transition-colors",
                idx === activeIdx
                  ? "bg-[#00E5FF]"
                  : idx < activeIdx
                  ? "bg-[#00FF88]/60"
                  : "bg-zinc-800 hover:bg-zinc-700"
              )}
            />
          ))}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "px-2.5 py-1 font-mono-code text-[11px] uppercase tracking-wider border transition-colors",
                  category === cat
                    ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                    : "border-white/10 bg-[#101014] text-zinc-400 hover:text-white"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {!useStandardGrid ? (
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToCard(activeIdx - 1)}
                disabled={activeIdx === 0}
                aria-label="Previous project"
                className="border border-white/20 p-2 text-zinc-300 hover:border-[#00E5FF] disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(activeIdx + 1)}
                disabled={activeIdx >= filtered.length - 1}
                aria-label="Next project"
                className="border border-white/20 p-2 text-zinc-300 hover:border-[#00E5FF] disabled:opacity-30"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Editorial 3D Viewfinder Track (smooth slow auto-sliding + hover pause) or 3D Grid */}
      <div
        className="pb-16 stage-3d"
        data-animate-3d
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <div
          ref={trackRef}
          className={cn(
            useStandardGrid
              ? "mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3 pt-4"
              : cn(
                  "flex flex-col lg:flex-row gap-6 px-4 sm:px-6 lg:px-10 pt-4 lg:overflow-x-auto scrollbar-hide",
                  !autoSlide || isPaused ? "lg:snap-x" : ""
                )
          )}
        >
          {filtered.map((project, idx) => (
            <Tilt3D
              key={project.id}
              maxTilt={6}
              scaleOnHover={1.015}
              className={cn(
                useStandardGrid ? "w-full" : "w-full lg:w-[74vw] xl:w-[62vw] shrink-0 lg:snap-center"
              )}
            >
              <article
                data-cursor="VIEW PROJECT"
                onMouseEnter={() => setActiveIdx(idx)}
                className="h-full relative border border-white/15 bg-[#101014] flex flex-col justify-between overflow-hidden group transition-colors hover:border-[#00E5FF]/60"
              >
              {/* Viewfinder Corner Brackets */}
              <span className="pointer-events-none absolute top-2 left-2 z-20 h-3 w-3 border-t border-l border-[#00E5FF]" />
              <span className="pointer-events-none absolute top-2 right-2 z-20 h-3 w-3 border-t border-r border-[#00E5FF]" />

              <div
                className={cn(
                  "grid",
                  useStandardGrid ? "grid-cols-1" : "lg:grid-cols-12 min-h-[430px]"
                )}
              >
                {/* Screenshot or Neutral Verified Technical Preview */}
                <Link
                  href={`/projects/${project.slug}`}
                  className={cn(
                    "relative block overflow-hidden bg-[#050505] border-b border-white/10",
                    useStandardGrid
                      ? "h-48"
                      : "h-56 lg:h-auto lg:col-span-6 lg:border-b-0 lg:border-r"
                  )}
                >
                  {project.screenshot ? (
                    <Image
                      src={project.screenshot}
                      alt={`${project.name} preview`}
                      fill
                      loading={idx < 4 ? "eager" : "lazy"}
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-full w-full dotted-matrix-bg p-6 flex flex-col justify-between">
                      <div className="flex items-center justify-between font-mono-code text-xs text-[#00E5FF]">
                        <span>{String(idx + 1).padStart(2, "0")} {"//"} {project.category}</span>
                        <FolderGit2 className="h-4 w-4 text-purple-300" />
                      </div>
                      <div className="space-y-2">
                        <p className="font-heading text-2xl sm:text-3xl font-bold text-[#F5F5F0]">
                          {project.name}
                        </p>
                        <p className="font-mono-code text-xs text-zinc-400">
                          {project.techStack.join(" · ")}
                        </p>
                      </div>
                      <div className="font-mono-code text-[11px] text-[#00FF88]">
                        STATUS: {project.status.toUpperCase()} · {project.year}
                      </div>
                    </div>
                  )}
                </Link>

                {/* Project Details & Actions */}
                <div
                  className={cn(
                    "p-6 flex flex-col justify-between gap-5",
                    useStandardGrid ? "" : "lg:col-span-6 lg:p-8"
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono-code text-[11px] uppercase tracking-wider text-zinc-400">
                      <span className="text-[#00E5FF]">
                        {String(idx + 1).padStart(2, "0")} · {project.category}
                      </span>
                      <span>{project.status}</span>
                    </div>

                    <Link href={`/projects/${project.slug}`} className="block">
                      <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#F5F5F0] group-hover:text-[#00E5FF] transition-colors">
                        {project.name}
                      </h3>
                    </Link>

                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-4">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.techStack.slice(0, 6).map((tech) => (
                        <span
                          key={tech}
                          className="border border-white/15 bg-[#050505] px-2.5 py-0.5 font-mono-code text-[10px] text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-[#00E5FF] px-3 py-1.5 font-mono-code text-[11px] font-semibold text-[#050505] hover:bg-[#F5F5F0] transition-colors"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Live Website</span>
                      </a>
                    ) : null}

                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 font-mono-code text-[11px] text-zinc-200 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                      >
                        <Github className="h-3 w-3" />
                        <span>GitHub Repository</span>
                      </a>
                    ) : null}

                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 border border-purple-400/40 bg-purple-500/10 px-3 py-1.5 font-mono-code text-[11px] text-purple-200 hover:bg-purple-500/20"
                    >
                      <span>View Case Study</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleCopy(project)}
                      className="ml-auto inline-flex items-center gap-1 border border-white/10 px-2.5 py-1.5 font-mono-code text-[11px] text-zinc-400 hover:text-[#00FF88]"
                    >
                      {copiedId === project.id ? (
                        <Check className="h-3 w-3 text-[#00FF88]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>{copiedId === project.id ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
              </div>
              </article>
            </Tilt3D>
          ))}
        </div>
      </div>
    </section>
  );
}
