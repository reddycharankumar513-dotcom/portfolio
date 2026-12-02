"use client";

import React, { useState } from "react";
import { Briefcase, CheckCircle2, ChevronDown, ChevronUp, GraduationCap } from "lucide-react";
import type { Education, Experience } from "@/lib/schemas";

export function CareerTimelineSection({
  experience,
  education,
}: {
  experience: Experience[];
  education: Education[];
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    experience.forEach((e) => {
      map[e.id] = true;
    });
    return map;
  });

  return (
    <section
      id="experience"
      data-chapter="experience"
      className="bg-[#050505] border-t border-white/10 px-4 py-20 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl space-y-14">
        <div className="border-b border-white/10 pb-6">
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00E5FF]">
            06 — EXPERIENCE &amp; EDUCATION
          </p>
          <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5F5F0] mt-1">
            Career &amp; Academic Timeline
          </h2>
        </div>

        <div data-animate-3d className="grid gap-12 lg:grid-cols-12 stage-3d">
          {/* Experience Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
              <Briefcase className="h-4 w-4" />
              <span>Professional Experience &amp; Leadership</span>
            </div>

            <div className="space-y-4">
              {experience.map((exp) => {
                const isOpen = expanded[exp.id] ?? true;
                return (
                  <div key={exp.id} className="card-3d border border-white/15 bg-[#101014] p-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-heading text-2xl sm:text-3xl font-bold text-[#00E5FF]">
                          {exp.startDate} – {exp.endDate}
                        </p>
                        <h3 className="font-heading text-xl font-bold text-[#F5F5F0] mt-1">
                          {exp.position}
                        </h3>
                        <p className="font-mono-code text-xs text-zinc-400">
                          {exp.organization} · {exp.location} · [{exp.status}]
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpanded((prev) => ({ ...prev, [exp.id]: !prev[exp.id] }))
                        }
                        aria-expanded={isOpen}
                        className="border border-white/15 p-2 text-zinc-300 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                      >
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {isOpen ? (
                      <div className="space-y-3 pt-1">
                        <ul className="space-y-1.5 text-sm text-zinc-300">
                          {exp.responsibilities.map((r) => (
                            <li key={r} className="flex items-start gap-2">
                              <CheckCircle2 className="h-4 w-4 text-[#00FF88] shrink-0 mt-0.5" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-1.5">
                          {exp.skills.map((s) => (
                            <span
                              key={s}
                              className="border border-white/10 bg-[#101014] px-2.5 py-0.5 font-mono-code text-[11px] text-zinc-300"
                            >
                              {s}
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

          {/* Education Column */}
          <div id="education" className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 font-mono-code text-xs uppercase tracking-widest text-purple-300">
              <GraduationCap className="h-4 w-4" />
              <span>Academic Qualifications</span>
            </div>

            <div className="space-y-4">
              {education.map((edu) => (
                <div key={edu.id} className="card-3d border border-white/15 bg-[#101014] p-5 space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-heading text-2xl sm:text-3xl font-bold text-purple-300">
                      {edu.startDate} – {edu.endDate}
                    </p>
                    <span className="border border-[#00FF88]/40 bg-[#00FF88]/10 px-2.5 py-1 font-mono-code text-xs text-[#00FF88]">
                      {edu.score}
                    </span>
                  </div>

                  <h3 className="font-heading text-xl font-bold text-[#F5F5F0]">
                    {edu.institution}
                  </h3>
                  <p className="text-sm text-zinc-300">
                    {edu.degree}
                    {edu.specialization ? ` — ${edu.specialization}` : ""}
                  </p>
                  <p className="font-mono-code text-xs text-zinc-500">{edu.location}</p>

                  {edu.coursework && edu.coursework.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {edu.coursework.map((cw) => (
                        <span
                          key={cw}
                          className="border border-white/10 bg-[#101014] px-2.5 py-0.5 font-mono-code text-[10px] text-zinc-300"
                        >
                          {cw}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
