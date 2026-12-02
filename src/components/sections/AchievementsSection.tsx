"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Award, Code2, ExternalLink, Maximize2, Trophy, Users, X } from "lucide-react";
import type { Achievement, SocialLink } from "@/lib/schemas";

export function AchievementsSection({
  achievements,
  codingLinks,
}: {
  achievements: Achievement[];
  codingLinks: SocialLink[];
}) {
  const [previewImg, setPreviewImg] = useState<{ src: string; title: string } | null>(null);

  return (
    <section id="achievements" data-section="achievements" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-10">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
            07 // Recognition, Leadership &amp; DSA
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
            Achievements &amp; Leadership
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach) => (
            <article key={ach.id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
              {ach.image ? (
                <button
                  type="button"
                  onClick={() => setPreviewImg({ src: ach.image!, title: ach.title })}
                  className="relative h-52 w-full overflow-hidden border-b border-slate-800 group"
                  aria-label={`View ${ach.title} photo`}
                >
                  <Image
                    src={ach.image}
                    alt={ach.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] text-cyan-200 border border-cyan-400/30">
                    <Maximize2 className="h-3 w-3" /> Enlarge Photo
                  </span>
                </button>
              ) : null}

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 font-mono-code text-[10px] text-amber-300">
                      {ach.category === "Hackathon" ? (
                        <Trophy className="h-3 w-3" />
                      ) : ach.category === "Competitive Coding" ? (
                        <Code2 className="h-3 w-3" />
                      ) : ach.category === "Community" ? (
                        <Users className="h-3 w-3" />
                      ) : (
                        <Award className="h-3 w-3" />
                      )}
                      {ach.category}
                    </span>
                    <span className="font-mono-code text-xs text-slate-400">{ach.date}</span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-white">{ach.title}</h3>
                  <p className="text-xs font-medium text-cyan-300">{ach.organization}</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{ach.description}</p>
                </div>

                <ul className="space-y-1 pt-3 border-t border-slate-800/70 text-xs text-slate-400">
                  {ach.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span className="text-[#00FF88]">▸</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Coding Profiles Bar */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-lg font-bold text-white">
              Competitive Coding &amp; DSA Profiles
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified problem-solving handles from resume.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {codingLinks.map((c) => (
              <a
                key={c.id}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-mono-code text-cyan-200 hover:border-cyan-400/50 hover:text-[#00F5FF] transition-colors"
              >
                <span>{c.platform}</span>
                {c.handle ? <span className="text-slate-400">@{c.handle}</span> : null}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {previewImg ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="glass-panel max-w-3xl w-full rounded-2xl p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-heading text-base font-semibold text-white">{previewImg.title}</p>
              <button
                type="button"
                onClick={() => setPreviewImg(null)}
                aria-label="Close photo"
                className="rounded-lg p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-[65vh] w-full overflow-hidden rounded-xl bg-black">
              <Image src={previewImg.src} alt={previewImg.title} fill className="object-contain" />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
