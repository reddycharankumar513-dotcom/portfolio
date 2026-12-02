import Link from "next/link";
import { ArrowUpRight, ExternalLink, Terminal } from "lucide-react";
import { PlatformLogo } from "@/components/coding/PlatformLogo";
import { Tilt3D } from "@/components/common/Tilt3D";
import type { CodingProfileEntry } from "@/lib/schemas";

export function CodingProfilesPreview({ profiles }: { profiles: CodingProfileEntry[] }) {
  return (
    <section
      id="coding"
      data-chapter="coding"
      className="bg-[#050505] border-t border-white/10 px-4 py-20 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
              08 — CODING PROFILES
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5F5F0] mt-1">
              Coding Profiles &amp; Activity Hub
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Integrated across LeetCode, HackerRank, CodeChef, GeeksforGeeks, GitHub, and LinkedIn.
            </p>
          </div>
          <Link
            href="/coding-profiles"
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-[#00F5FF] hover:bg-cyan-400/20"
          >
            <span>Open Full Analytics Dashboard</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div data-animate-3d className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stage-3d">
          {profiles.map((p) => (
            <Tilt3D key={p.id} maxTilt={8} scaleOnHover={1.02}>
              <div className="h-full glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700/80">
                      <PlatformLogo logoKey={p.logoKey} className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-white">{p.platform}</h3>
                      <p className="font-mono-code text-xs text-cyan-300">@{p.username}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 font-mono-code text-[10px] text-[#00FF88]">
                    <Terminal className="h-2.5 w-2.5" /> Verified
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800/70 text-xs">
                  <Link
                    href="/coding-profiles"
                    className="text-slate-300 hover:text-[#00F5FF] transition-colors"
                  >
                    Inspect Analytics →
                  </Link>
                  <a
                    href={p.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-code text-[#00F5FF] hover:underline"
                  >
                    <span>Profile</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </Tilt3D>
          ))}
        </div>
      </div>
    </section>
  );
}
