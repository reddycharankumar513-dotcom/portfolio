"use client";

import React, { useEffect, useState } from "react";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";

export function CustomCursor() {
  const { reducedMotion, isRecruiterMode } = usePortfolioTheme();
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [label, setLabel] = useState<string>("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || isRecruiterMode) {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorNode = target?.closest<HTMLElement>("[data-cursor]");
      if (cursorNode) {
        setLabel(cursorNode.dataset.cursor ?? "");
      } else if (target?.closest("a")) {
        setLabel("OPEN");
      } else if (target?.closest("button")) {
        setLabel("ACT");
      } else {
        setLabel("");
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion, isRecruiterMode]);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 will-change-transform no-print"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
      }}
    >
      {label ? (
        <div className="rounded-full border border-[#00E5FF]/80 bg-[#050505]/90 px-2.5 py-1 font-mono-code text-[10px] tracking-widest text-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.28)]">
          {label}
        </div>
      ) : (
        <div className="h-3.5 w-3.5 rounded-full border border-[#F5F5F0]/75 bg-[#00E5FF]/25" />
      )}
    </div>
  );
}
