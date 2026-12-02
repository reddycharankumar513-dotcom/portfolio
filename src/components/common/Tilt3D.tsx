"use client";

import React, { useRef, useState } from "react";
import { usePortfolioTheme } from "@/components/providers/PortfolioThemeProvider";
import { cn } from "@/lib/utils";

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scaleOnHover?: number;
  ambientFloat?: boolean;
}

/**
 * Hardware-accelerated interactive 3D perspective card with pointer-tracked tilt,
 * specular radial spotlight, and automatic fallback under reduced motion / recruiter mode.
 */
export function Tilt3D({
  children,
  className,
  maxTilt = 8,
  scaleOnHover = 1.015,
  ambientFloat = false,
}: Tilt3DProps) {
  const { reducedMotion, isRecruiterMode } = usePortfolioTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)"
  );
  const [spot, setSpot] = useState({ x: 50, y: 50, opacity: 0 });

  const disabled = reducedMotion || isRecruiterMode;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, ${scaleOnHover})`
    );
    setSpot({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTransform("perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
    setSpot((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        disabled
          ? undefined
          : {
              transform,
              transformStyle: "preserve-3d",
              transition: spot.opacity ? "transform 0.14s ease-out" : "transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)",
            }
      }
      className={cn(
        "relative will-change-transform",
        !disabled && ambientFloat ? "float-3d-slow" : "",
        className
      )}
    >
      {children}
      {!disabled ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.opacity * 0.22,
            background: `radial-gradient(circle at ${spot.x}% ${spot.y}%, rgba(0, 229, 255, 0.55), transparent 60%)`,
          }}
        />
      ) : null}
    </div>
  );
}
