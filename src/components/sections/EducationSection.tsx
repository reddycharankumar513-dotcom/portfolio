import { BookOpen, Calendar, GraduationCap, MapPin } from "lucide-react";
import type { Education } from "@/lib/schemas";

export function EducationSection({ education }: { education: Education[] }) {
  return (
    <section id="education" data-section="education" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-10">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
            05 // Academic Foundation
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
            Education Timeline
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Verified academic credentials from Aditya University, Narayana Junior College, and Montessori School.
          </p>
        </div>

        {/* Animated Vertical Education Timeline */}
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[#00F5FF] before:via-[#8B5CF6] before:to-[#00FF88]">
          {education.map((edu, idx) => (
            <div
              key={edu.id}
              className={`relative glass-card rounded-2xl p-6 flex flex-col justify-between gap-4 ${
                idx === 0 ? "border-cyan-400/35" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute -left-[22px] sm:-left-[30px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#050510] bg-purple-400 shadow-[0_0_12px_#8B5CF6]"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-purple-500/15 border border-purple-400/30 px-2.5 py-1 font-mono-code text-xs text-purple-200">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>{edu.score}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-cyan-300" />
                    {edu.startDate} – {edu.endDate}
                  </span>
                </div>

                <div>
                  <h3 className="font-heading text-xl font-bold text-white">{edu.institution}</h3>
                  <p className="text-sm text-cyan-300 font-medium mt-0.5">
                    {edu.degree}
                    {edu.specialization ? ` — ${edu.specialization}` : ""}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-400 mt-1">
                    <MapPin className="h-3 w-3" /> {edu.location}
                  </p>
                </div>

                {edu.scoreNote ? (
                  <p className="text-xs text-slate-400 italic">{edu.scoreNote}</p>
                ) : null}

                {edu.semesterScores && edu.semesterScores.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {edu.semesterScores.map((sem) => (
                      <span
                        key={sem}
                        className="rounded-md bg-slate-900/80 border border-slate-800 px-2.5 py-1 font-mono-code text-[11px] text-slate-300"
                      >
                        {sem}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              {edu.coursework && edu.coursework.length > 0 ? (
                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <p className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-wider text-slate-400">
                    <BookOpen className="h-3.5 w-3.5 text-[#00FF88]" /> Core Technical Areas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {edu.coursework.map((cw) => (
                      <span
                        key={cw}
                        className="rounded-md border border-cyan-400/20 bg-cyan-400/5 px-2.5 py-0.5 text-xs text-cyan-200"
                      >
                        {cw}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
