"use client";

import React from "react";
import { PortfolioThemeProvider, usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import { OsBootLoader } from "@/components/os/OsBootLoader";
import { CustomCursor } from "@/components/common/CustomCursor";
import { Scroll3DDirector } from "@/components/common/Scroll3DDirector";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CommandPalette } from "@/components/command/CommandPalette";
import { InteractiveTerminal, type TerminalDataBundle } from "@/components/terminal/InteractiveTerminal";
import { FloatingAiAssistant } from "@/components/ai/FloatingAiAssistant";

function TerminalModalHost({ data }: { data: TerminalDataBundle }) {
  const { terminalOpen, setTerminalOpen } = usePortfolioTheme();
  if (!terminalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Developer Terminal"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
      onClick={() => setTerminalOpen(false)}
    >
      <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <InteractiveTerminal data={data} isModal onClose={() => setTerminalOpen(false)} />
      </div>
    </div>
  );
}

export function PortfolioShell({
  children,
  data,
  defaultTheme = "hybrid",
}: {
  children: React.ReactNode;
  data: TerminalDataBundle;
  defaultTheme?: "hybrid" | "futuristic" | "terminal" | "glassmorphism" | "recruiter";
}) {
  return (
    <PortfolioThemeProvider defaultTheme={defaultTheme}>
      <div className="film-grain-overlay" aria-hidden="true" />
      <CustomCursor />
      <Scroll3DDirector />
      <OsBootLoader />
      <Navbar resumeUrl={data.profile.resumeUrl} />
      <main className="min-h-screen pt-14">{children}</main>
      <Footer profile={data.profile} socialLinks={data.socialLinks} />
      <CommandPalette data={data} />
      <TerminalModalHost data={data} />
      <FloatingAiAssistant />
    </PortfolioThemeProvider>
  );
}
