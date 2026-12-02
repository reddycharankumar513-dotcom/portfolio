"use client";

import React, { useState } from "react";
import { Briefcase, Calendar, CheckCircle2, ChevronDown, ChevronUp, MapPin } from "lucide-react";
import type { Experience } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function ExperienceTimelineSection({ experience }: { experience: Experience[] }) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const e of experience) init[e.id] = true;
    return init;
  });

  const toggle = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="experience" data-section="experience" className="px-4 py-20 sm:px-6 bg-[#070818]/60">
      <div className="mx-auto max-w-5xl space-y-10">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
            04 // Experience &amp; Leadership Timeline
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
            Professional Experience
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Verified traineeship, technical leadership, and community coordination roles.
          </p>
        </div>

        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[#00F5FF] before:via-[#8B5CF6] before:to-[#00FF88]">
          {experience.map((exp) => {
            const isExpanded = expandedIds[exp.id] ?? true;
            return (
              <div key={exp.id} className="relative glass-card rounded-2xl p-6">
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[30px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#050510] bg-[#00F5FF] shadow-[0_0_12px_#00F5FF]"
                />
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-cyan-400/15 px-2 py-0.5 font-mono-code text-[10px] text-cyan-300">
                        <Briefcase className="h-3 w-3" /> {exp.type}
                      </span>
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 font-mono-code text-[10px] border",
                          exp.status === "Completed"
                            ? "border-emerald-500/40 bg-emerald-500/15 text-[#00FF88]"
                            : "border-purple-400/40 bg-purple-500/15 text-purple-200"
                        )}
                      >
                        {exp.status}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-white mt-2">
                      {exp.position}
                    </h3>
                    <p className="text-sm font-medium text-cyan-300">{exp.organization}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right font-mono-code text-xs text-slate-400 space-y-1">
                      <p className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-purple-300" />
                        {exp.startDate} – {exp.endDate}
                      </p>
                      <p className="flex items-center justify-end gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                        {exp.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(exp.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-[11px] font-mono-code text-slate-300 hover:border-cyan-400/50"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3 w-3" /> Hide Details
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" /> Expand Details
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded ? (
                  <div className="mt-4 space-y-4">
                    <ul className="space-y-1.5 text-sm text-slate-300">
                      {exp.responsibilities.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#00FF88] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/70">
                      {exp.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 font-mono-code text-[11px] text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
