"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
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

const NAV_ITEMS = [
  { label: "Home", href: "/", sectionId: "home" },
  { label: "About", href: "/about", sectionId: "about" },
  { label: "Skills", href: "/skills", sectionId: "skills" },
  { label: "Projects", href: "/projects", sectionId: "projects" },
  { label: "Experience", href: "/experience", sectionId: "experience" },
  { label: "Education", href: "/education", sectionId: "education" },
  { label: "Certifications", href: "/certifications", sectionId: "certifications" },
  { label: "Coding Profiles", href: "/coding-profiles", sectionId: "coding" },
  { label: "Achievements", href: "/achievements", sectionId: "achievements" },
  { label: "GitHub", href: "/github", sectionId: "github" },
  { label: "Contact", href: "/contact", sectionId: "contact" },
];

const THEMES: Array<{ id: PortfolioTheme; label: string }> = [
  { id: "hybrid", label: "Hybrid AI + Glass" },
  { id: "futuristic", label: "Futuristic AI" },
  { id: "terminal", label: "Developer Terminal" },
  { id: "glassmorphism", label: "Glassmorphism" },
  { id: "recruiter", label: "Recruiter Clean" },
];

export function Navbar({ resumeUrl }: { resumeUrl: string }) {
  const pathname = usePathname();
  const { theme, setTheme, setCommandOpen, setTerminalOpen, setAssistantOpen } =
    usePortfolioTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((window.scrollY / docHeight) * 100)) : 0;
      setScrollProgress(pct);

      if (pathname === "/") {
        const sections = document.querySelectorAll<HTMLElement>("section[data-section]");
        let current = "home";
        sections.forEach((sec) => {
          if (window.scrollY >= sec.offsetTop - 160) {
            current = sec.dataset.section || current;
          }
        });
        setActiveSection(current);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setThemeOpen(false);
  }, [pathname]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 pt-3 sm:px-6 no-print">
      <div className="glass-panel mx-auto max-w-7xl rounded-2xl shadow-xl overflow-visible">
        {/* Scroll progress bar */}
        <div className="h-[2px] w-full bg-slate-800/60 overflow-hidden rounded-t-2xl">
          <div
            className="h-full bg-gradient-to-r from-[#00F5FF] via-[#8B5CF6] to-[#00FF88] transition-[width] duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center justify-between gap-3 px-4 py-2.5"
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#00F5FF]/20 to-[#8B5CF6]/30 border border-cyan-400/40 font-mono-code text-xs font-bold text-[#00F5FF]">
              CK
            </span>
            <div className="hidden sm:block leading-tight">
              <span className="font-heading text-sm font-bold tracking-wide text-slate-100 block">
                CHARAN.AI
              </span>
              <span className="font-mono-code text-[10px] text-slate-400 block">
                AI/ML · FULL-STACK
              </span>
            </div>
          </Link>

          {/* Desktop links */}
          <ul className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === "/"
                  ? activeSection === item.sectionId
                  : pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

              const targetHref =
                pathname === "/" && item.sectionId !== "home"
                  ? `/#${item.sectionId}`
                  : item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={targetHref}
                    className={cn(
                      "px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                      isActive
                        ? "bg-cyan-400/15 text-[#00F5FF] border border-cyan-400/30"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Action toolbar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="Search & Command Palette (Ctrl+K)"
              aria-label="Open Command Palette"
              className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden lg:inline rounded bg-slate-800 px-1.5 py-0.5 font-mono-code text-[10px] text-slate-400">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              title="Open Interactive Terminal"
              aria-label="Open Terminal"
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-mono-code text-[#00FF88] hover:bg-emerald-500/20 transition-colors"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Terminal</span>
            </button>

            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              title="Ask AI Portfolio Assistant"
              aria-label="Open AI Assistant"
              className="hidden sm:flex items-center gap-1.5 rounded-lg border border-purple-500/35 bg-purple-500/15 px-2.5 py-1.5 text-xs text-purple-200 hover:bg-purple-500/25 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              <span className="hidden md:inline">Ask AI</span>
            </button>

            {/* Theme switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setThemeOpen((v) => !v)}
                aria-label="Switch Theme"
                aria-expanded={themeOpen}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-200 hover:border-cyan-400/50 transition-colors"
              >
                <Palette className="h-3.5 w-3.5 text-cyan-300" />
                <span className="hidden md:inline capitalize">{theme}</span>
              </button>
              {themeOpen ? (
                <div className="glass-panel absolute right-0 mt-2 w-48 rounded-xl p-1.5 shadow-2xl z-50">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id);
                        setThemeOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between",
                        theme === t.id
                          ? "bg-cyan-400/15 text-[#00F5FF]"
                          : "text-slate-300 hover:bg-white/5"
                      )}
                    >
                      <span>{t.label}</span>
                      {theme === t.id ? <span className="text-[10px]">●</span> : null}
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
              className="hidden sm:flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-3 py-1.5 text-xs font-semibold text-slate-950 hover:opacity-90 transition-opacity"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Resume</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
              className="xl:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/70 text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileOpen ? (
          <div className="xl:hidden border-t border-slate-800/80 px-4 py-3 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-medium",
                    pathname === item.href
                      ? "bg-cyan-400/15 text-[#00F5FF]"
                      : "text-slate-300 hover:bg-white/5"
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/terminal"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-[#00FF88] hover:bg-white/5"
              >
                Terminal Page
              </Link>
              <Link
                href="/resume"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-cyan-300 hover:bg-white/5"
              >
                Resume Page
              </Link>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
              <a
                href={resumeUrl}
                download
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-3 py-2 text-xs font-semibold text-slate-950"
              >
                <Download className="h-3.5 w-3.5" />
                Download Resume
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAssistantOpen(true);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/15 px-3 py-2 text-xs text-purple-200"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
