"use client";

import { useEffect } from "react";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";

/**
 * Observes sections/cards marked with [data-animate-3d] and triggers smooth 3D
 * perspective depth entrance transitions once scrolled into the viewport.
 */
export function Scroll3DDirector() {
  const { reducedMotion, isRecruiterMode } = usePortfolioTheme();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-animate-3d]"));
    if (targets.length === 0) return;

    if (reducedMotion || isRecruiterMode || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.setAttribute("data-inview-3d", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-inview-3d", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.setAttribute("data-inview-3d", "true");
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [reducedMotion, isRecruiterMode]);

  return null;
}
