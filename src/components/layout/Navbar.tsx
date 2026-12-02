"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Download,
  Menu,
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
import { cn } from "@/lib/utils";

export const CHAPTERS = [
  { num: "01", id: "home", name: "Introduction", label: "Hero & Identity", href: "/#home" },
  { num: "02", id: "about", name: "About Me", label: "Background & Stats", href: "/#about" },
  { num: "03", id: "projects", name: "Selected Work", label: "24 Verified Projects", href: "/#projects" },
  { num: "04", id: "skills", name: "Technical Expertise", label: "AI, Engineering & Dev", href: "/#skills" },
  { num: "05", id: "process", name: "Engineering Process", label: "Idea to Deployment", href: "/#process" },
  { num: "06", id: "experience", name: "Experience & Education", label: "Eduexpose & Aditya Univ.", href: "/#experience" },
  { num: "07", id: "certifications", name: "Certifications & Awards", label: "TVS E.P.I.C & 18 Badges", href: "/#certifications" },
  { num: "08", id: "coding", name: "Coding Profiles", label: "LeetCode, CodeChef, GitHub", href: "/#coding" },
  { num: "09", id: "terminal", name: "Developer Terminal", label: "visitor@charan-portfolio", href: "/#terminal" },
  { num: "10", id: "contact", name: "Contact", label: "6-Line Opportunity Brief", href: "/#contact" },
];

const ROUTE_CHAPTER_MAP: Record<string, { num: string; name: string }> = {
  "/": { num: "01", name: "Introduction" },
  "/about": { num: "02", name: "About Me" },
  "/projects": { num: "03", name: "Projects" },
  "/skills": { num: "04", name: "Technical Expertise" },
  "/experience": { num: "06", name: "Experience" },
  "/education": { num: "06", name: "Education" },
  "/certifications": { num: "07", name: "Certifications" },
  "/achievements": { num: "07", name: "Achievements" },
  "/coding-profiles": { num: "08", name: "Coding Profiles" },
  "/github": { num: "08", name: "GitHub Analytics" },
  "/terminal": { num: "09", name: "Developer Terminal" },
  "/resume": { num: "00", name: "Public Resume" },
  "/contact": { num: "10", name: "Contact" },
};

const THEMES: Array<{ id: PortfolioTheme; label: string }> = [
  { id: "hybrid", label: "Cinematic Editorial" },
  { id: "recruiter", label: "Professional Mode" },
  { id: "futuristic", label: "Futuristic AI" },
  { id: "terminal", label: "Developer Terminal" },
  { id: "glassmorphism", label: "Glassmorphism" },
];

export function Navbar({ resumeUrl }: { resumeUrl: string }) {
  const pathname = usePathname();
  const {
    theme,
    setTheme,
    setCommandOpen,
    setTerminalOpen,
    setAssistantOpen,
    menuOpen,
    setMenuOpen,
    isRecruiterMode,
  } = usePortfolioTheme();

  const [themeOpen, setThemeOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(CHAPTERS[0]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((window.scrollY / docHeight) * 100)) : 0;
      setScrollProgress(pct);

      if (pathname === "/") {
        const sections = document.querySelectorAll<HTMLElement>("section[data-chapter]");
        let currentId = "home";
        sections.forEach((sec) => {
          if (window.scrollY >= sec.offsetTop - 200) {
            currentId = sec.dataset.chapter || currentId;
          }
        });
        const found = CHAPTERS.find((c) => c.id === currentId);
        if (found) setActiveChapter(found);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
    setThemeOpen(false);
  }, [pathname, setMenuOpen]);

  const routeFallback =
    ROUTE_CHAPTER_MAP[pathname] ??
    (pathname.startsWith("/projects/")
      ? { num: "03", name: "Case Study" }
      : pathname.startsWith("/admin")
      ? { num: "AD", name: "Admin Console" }
      : { num: "01", name: "Portfolio" });

  const displayNum = pathname === "/" ? activeChapter.num : routeFallback.num;
  const displayName = pathname === "/" ? activeChapter.name : routeFallback.name;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#050505]/88 backdrop-blur-md border-b border-white/10 no-print">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* CKR Personal Wordmark + Active Chapter */}
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded"
            >
              <span className="flex h-8 w-8 items-center justify-center border border-[#F5F5F0]/25 bg-[#101014] font-heading text-xs font-bold tracking-wider text-[#F5F5F0]">
                CKR
              </span>
              <span className="hidden sm:inline font-heading text-sm font-bold tracking-tight text-[#F5F5F0]">
                CHARAN
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2 border-l border-white/15 pl-4 font-mono-code text-[11px] uppercase tracking-wider">
              <span className="text-[#00E5FF]">{displayNum}</span>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-300 truncate max-w-[180px]">{displayName}</span>
            </div>
          </div>

          {/* Direct quick route links on xl desktop */}
          <nav aria-label="Quick Links" className="hidden xl:flex items-center gap-1">
            {[
              { label: "Projects", href: "/projects" },
              { label: "Coding Profiles", href: "/coding-profiles" },
              { label: "Certifications", href: "/certifications" },
              { label: "GitHub", href: "/github" },
              { label: "Resume", href: "/resume" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-2.5 py-1 text-xs font-mono-code uppercase tracking-wider transition-colors",
                  pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
                    ? "text-[#00E5FF]"
                    : "text-zinc-400 hover:text-[#F5F5F0]"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Scroll percentage (hidden on small mobile to preserve breathing room) */}
            <span className="hidden sm:inline font-mono-code text-xs text-[#00FF88] mr-1">
              {String(scrollProgress).padStart(3, "0")}%
            </span>

            {/* Recruiter / Professional Mode quick toggle */}
            <button
              type="button"
              onClick={() => setTheme(isRecruiterMode ? "hybrid" : "recruiter")}
              title="Toggle Recruiter-Friendly Professional Mode"
              aria-pressed={isRecruiterMode}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-code text-[11px] uppercase tracking-wider transition-colors",
                isRecruiterMode
                  ? "border-[#00FF88] bg-[#00FF88]/15 text-[#00FF88]"
                  : "border-white/15 bg-[#101014] text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]"
              )}
            >
              <Briefcase className="h-3 w-3" />
              <span className="hidden lg:inline">{isRecruiterMode ? "Pro View: ON" : "Pro View"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open Command Palette"
              title="Search (Ctrl+K)"
              className="inline-flex items-center gap-1.5 border border-white/15 bg-[#101014] px-2.5 py-1.5 font-mono-code text-[11px] text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="hidden lg:inline text-[10px] text-zinc-500">Ctrl+K</kbd>
            </button>

            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              aria-label="Open Terminal"
              className="hidden md:inline-flex items-center gap-1.5 border border-[#00FF88]/40 bg-[#00FF88]/10 px-2.5 py-1.5 font-mono-code text-[11px] text-[#00FF88] hover:bg-[#00FF88]/20"
            >
              <Terminal className="h-3.5 w-3.5" />
            </button>

            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setThemeOpen((v) => !v)}
                aria-label="Switch Theme"
                aria-expanded={themeOpen}
                className="inline-flex items-center gap-1 border border-white/15 bg-[#101014] px-2.5 py-1.5 font-mono-code text-[11px] text-zinc-300 hover:border-[#00E5FF]"
              >
                <Palette className="h-3.5 w-3.5 text-[#00E5FF]" />
              </button>
              {themeOpen ? (
                <div className="glass-panel absolute right-0 mt-2 w-48 p-1.5 shadow-2xl z-50">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id);
                        setThemeOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 text-xs font-mono-code transition-colors flex items-center justify-between",
                        theme === t.id
                          ? "bg-[#00E5FF]/15 text-[#00E5FF]"
                          : "text-zinc-300 hover:bg-white/5"
                      )}
                    >
                      <span>{t.label}</span>
                      {theme === t.id ? <span>●</span> : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <a
              href={resumeUrl}
              download
              onClick={() => {
                fetch("/api/analytics", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ type: "resume_download", target: "navbar" }),
                }).catch(() => {});
              }}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#F5F5F0] px-3 py-1.5 font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[#050505] hover:bg-[#00E5FF] transition-colors"
            >
              <Download className="h-3 w-3" />
              <span>Resume</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-1.5 border border-[#00E5FF]/50 bg-[#101014] px-3 py-1.5 font-mono-code text-[11px] uppercase tracking-wider text-[#F5F5F0] hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
            >
              {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
              <span>{menuOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>

        {/* Calibrated ruler tick-mark scroll progress bar */}
        <div className="relative h-1.5 w-full bg-[#101014] ruler-ticks overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#00E5FF] via-[#8B5CF6] to-[#00FF88] transition-[width] duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* Full-Screen Editorial Navigation Overlay */}
      {menuOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-Screen Chapter Navigation"
          className="fixed inset-0 z-[70] bg-[#050505]/97 backdrop-blur-xl overflow-y-auto px-6 py-8 sm:px-10 no-print"
        >
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div className="flex items-center gap-3">
                <span className="border border-white/25 bg-[#101014] px-2.5 py-1 font-heading text-sm font-bold text-[#F5F5F0]">
                  CKR
                </span>
                <span className="font-mono-code text-xs uppercase tracking-widest text-zinc-400">
                  NAVIGATION // 10 CHAPTERS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation overlay"
                className="inline-flex items-center gap-2 border border-[#00E5FF]/50 px-3.5 py-1.5 font-mono-code text-xs text-[#00E5FF] hover:bg-[#00E5FF]/15"
              >
                <X className="h-4 w-4" />
                <span>ESC / CLOSE</span>
              </button>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
              {/* 10 Chapters List */}
              <div className="lg:col-span-8 divide-y divide-white/10 border-y border-white/10">
                {CHAPTERS.map((ch) => (
                  <Link
                    key={ch.id}
                    href={ch.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between gap-4 py-3.5 hover:bg-white/[0.03] px-2 transition-colors"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span className="font-mono-code text-xs text-[#00E5FF]">{ch.num}</span>
                      <span className="font-heading text-xl sm:text-3xl font-bold text-[#F5F5F0] group-hover:text-[#00E5FF] transition-colors truncate">
                        {ch.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="hidden sm:inline font-mono-code text-xs text-zinc-400">
                        {ch.label}
                      </span>
                      <ArrowRight className="h-4 w-4 text-zinc-500 group-hover:text-[#00E5FF] group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                ))}
              </div>

              {/* Dedicated Pages, Actions & Mode Controls */}
              <div className="lg:col-span-4 space-y-6">
                <div className="border border-white/15 bg-[#101014] p-5 space-y-3">
                  <p className="font-mono-code text-[11px] uppercase tracking-widest text-[#00FF88]">
                    ● OPEN TO INTERNSHIPS
                  </p>
                  <p className="font-serif-editorial italic text-xl text-[#F5F5F0]">
                    Dedicated Portfolio Pages
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono-code text-xs">
                    <Link href="/projects" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]">Projects (24)</Link>
                    <Link href="/coding-profiles" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00FF88] hover:text-[#00FF88]">Coding Profiles</Link>
                    <Link href="/certifications" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]">Certifications</Link>
                    <Link href="/github" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]">GitHub Stats</Link>
                    <Link href="/terminal" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00FF88] hover:text-[#00FF88]">Terminal</Link>
                    <Link href="/resume" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]">Public Resume</Link>
                    <Link href="/contact" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]">Contact</Link>
                    <Link href="/admin/login" onClick={() => setMenuOpen(false)} className="border border-white/10 px-2.5 py-2 text-purple-300 hover:border-purple-400">Admin</Link>
                  </div>
                </div>

                <div className="border border-white/15 bg-[#101014] p-5 space-y-3">
                  <p className="font-mono-code text-[11px] uppercase tracking-widest text-zinc-400">
                    VISUAL MODE &amp; TOOLS
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        className={cn(
                          "px-3 py-2 text-left font-mono-code text-xs border transition-colors",
                          theme === t.id
                            ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                            : "border-white/10 text-zinc-300 hover:border-white/30"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setAssistantOpen(true);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 border border-purple-400/40 bg-purple-500/15 py-2 font-mono-code text-xs text-purple-200"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Charan AI
                    </button>
                    <a
                      href={resumeUrl}
                      download
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#F5F5F0] py-2 font-mono-code text-xs font-semibold text-[#050505]"
                    >
                      <Download className="h-3.5 w-3.5" /> Resume
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
