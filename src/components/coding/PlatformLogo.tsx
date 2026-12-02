import React from "react";
import { Code2, Github, Linkedin } from "lucide-react";

export function PlatformLogo({ logoKey, className = "h-6 w-6" }: { logoKey: string; className?: string }) {
  switch (logoKey.toLowerCase()) {
    case "leetcode":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M13.483 2.667a1.1 1.1 0 0 1 1.555 1.556l-7.24 7.24a1.1 1.1 0 0 0 0 1.555l7.24 7.24a1.1 1.1 0 0 1-1.555 1.555l-7.24-7.24a3.3 3.3 0 0 1 0-4.666l7.24-7.24Z"
            fill="#FFA116"
          />
          <path d="M10.5 12h9" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "hackerrank":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <polygon
            points="12,2 21,7 21,17 12,22 3,17 3,7"
            fill="#00EA64"
            fillOpacity="0.16"
            stroke="#00EA64"
            strokeWidth="1.8"
          />
          <path d="M9 8v8M15 8v8M9 12h6" stroke="#00EA64" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "codechef":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="#D97706" strokeWidth="1.8" fill="#D97706" fillOpacity="0.12" />
          <path
            d="M8.5 13.5c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5M9 16.5h6"
            stroke="#FBBF24"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "geeksforgeeks":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="4" width="19" height="16" rx="4" stroke="#22C55E" strokeWidth="1.8" fill="#22C55E" fillOpacity="0.12" />
          <path
            d="M10.5 9.5a2.8 2.8 0 1 0 0 5h1.5v-2.2h-1.8M17 9.5a2.8 2.8 0 1 0 0 5h1.2v-2.2h-1.5"
            stroke="#22C55E"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "github":
      return <Github className={`${className} text-slate-100`} aria-hidden="true" />;
    case "linkedin":
      return <Linkedin className={`${className} text-sky-400`} aria-hidden="true" />;
    default:
      return <Code2 className={`${className} text-[#00F5FF]`} aria-hidden="true" />;
  }
}
