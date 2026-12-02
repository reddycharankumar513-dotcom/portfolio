import Image from "next/image";
import { cn } from "@/lib/utils";

interface ProfileFrameProps {
  src: string;
  alt: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-24 w-24",
  md: "h-44 w-44 sm:h-52 sm:w-52",
  lg: "h-56 w-56 sm:h-72 sm:w-72 lg:h-80 lg:w-80",
};

export function ProfileFrame({ src, alt, size = "lg", className }: ProfileFrameProps) {
  return (
    <div className={cn("relative flex items-center justify-center animate-float-slow", className)}>
      {/* Holographic ambient glow */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#00F5FF]/25 via-[#8B5CF6]/20 to-[#00FF88]/20 blur-2xl"
      />
      {/* Rotating gradient ring */}
      <div
        aria-hidden="true"
        className={cn(
          "animated-border-ring relative rounded-full p-[3px] shadow-[0_0_35px_rgba(0,245,255,0.22)]",
          SIZE_MAP[size]
        )}
      >
        <div className="h-full w-full rounded-full bg-[#050510] p-1.5">
          <div className="relative h-full w-full overflow-hidden rounded-full border border-white/10">
            <Image
              src={src}
              alt={alt}
              fill
              priority={size === "lg"}
              sizes="(max-width: 640px) 224px, 320px"
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
