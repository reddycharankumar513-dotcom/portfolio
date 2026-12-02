"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Brain, ChevronDown, ChevronUp, Code2, Cpu } from "lucide-react";
import { Tilt3D } from "@/components/common/Tilt3D";
import type { Project, SkillItem } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    id: "intelligence",
    num: "01",
    name: "Intelligence",
    subtitle: "AI, Machine Learning, Computer Vision & Data Analytics",
    icon: <Brain className="h-5 w-5" />,
    accent: "text-[#00E5FF]",
    categories: ["Artificial Intelligence & Machine Learning", "Data Analytics"],
    coreSkills: [
      "Artificial Intelligence",
      "Machine Learning",
      "Generative AI",
      "Large Language Models",
      "Computer Vision",
      "Predictive Maintenance",
      "Data Analytics",
      "Scikit-learn",
      "OpenCV",
      "Gemini API",
      "WEKA",
      "Pandas & NumPy",
      "Power BI & MS Excel",
    ],
  },
  {
    id: "engineering",
    num: "02",
    name: "Engineering",
    subtitle: "Core CS, Algorithms, OOP, REST APIs & Databases",
    icon: <Cpu className="h-5 w-5" />,
    accent: "text-[#00FF88]",
    categories: [
      "Programming Languages",
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Databases",
    ],
    coreSkills: [
      "Java",
      "Python",
      "C & C++",
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "REST APIs",
      "Database Systems",
      "MySQL & PostgreSQL",
      "MongoDB Atlas",
      "Firebase",
      "SQL Joins & Schema Design",
    ],
  },
  {
    id: "development",
    num: "03",
    name: "Development",
    subtitle: "Full-Stack Web, Mobile, Cloud & CI/CD Delivery",
    icon: <Code2 className="h-5 w-5" />,
    accent: "text-purple-300",
    categories: [
      "Frontend Development",
      "Backend Development",
      "Cloud & Developer Tools",
      "Professional Skills",
    ],
    coreSkills: [
      "React",
      "Node.js",
      "Express.js",
      "JavaScript",
      "TypeScript",
      "Flutter",
      "JWT Authentication & RBAC",
      "Git and GitHub",
      "CI/CD Pipelines",
      "Linux (Red Hat RH124/RH134)",
      "Google Cloud",
    ],
  },
] as const;

export function TechnicalExpertiseSection({
  skills,
  projects,
}: {
  skills: SkillItem[];
  projects: Project[];
}) {
  const [activePillarId, setActivePillarId] = useState<string>("intelligence");
  const [showAllCategories, setShowAllCategories] = useState(false);

  const projectById = useMemo(() => {
    const map = new Map<string, Project>();
    for (const p of projects) {
      map.set(p.id, p);
      map.set(p.slug, p);
    }
    return map;
  }, [projects]);

  const activePillar = PILLARS.find((p) => p.id === activePillarId) ?? PILLARS[0];

  const groupedAll = useMemo(() => {
    const map = new Map<string, SkillItem[]>();
    for (const s of skills) {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    }
    return Array.from(map.entries());
  }, [skills]);

  const marqueeItems = useMemo(
    () => [
      "PYTHON",
      "JAVA",
      "TYPESCRIPT",
      "REACT 18",
      "NEXT.JS",
      "NODE.JS",
      "SCIKIT-LEARN",
      "OPENCV",
      "GEMINI API",
      "MONGODB ATLAS",
      "POSTGRESQL",
      "FLUTTER",
      "RED HAT LINUX",
      "CI/CD",
    ],
    []
  );

  return (
    <section
      id="skills"
      data-chapter="skills"
      className="bg-[#050505] overflow-hidden"
    >
      <div className="paper-band paper-cut-top px-4 pt-20 pb-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/15 pb-6">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-widest text-zinc-600">
                04 — TECHNICAL EXPERTISE // ARENA
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#050505] mt-1">
                Intelligence{" "}
                <span className="font-serif-editorial italic font-normal lowercase">
                  vs
                </span>{" "}
                Engineering.
              </h2>
            </div>
            <Link
              href="/skills"
              className="inline-flex items-center gap-1.5 border border-black/25 bg-white px-4 py-2 font-mono-code text-xs uppercase tracking-wider text-[#050505] hover:bg-[#050505] hover:text-[#F5F5F0] transition-colors"
            >
              <span>Open Full Skills Bento</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 3 Interactive Editorial 3D Arena Pillars */}
          <div data-animate-3d className="grid gap-4 lg:grid-cols-3 stage-3d">
            {PILLARS.map((pillar) => {
              const isActive = pillar.id === activePillarId;
              return (
                <Tilt3D key={pillar.id} maxTilt={7} scaleOnHover={1.015}>
                  <button
                    type="button"
                    onClick={() => setActivePillarId(pillar.id)}
                    className={cn(
                      "w-full h-full text-left border p-6 sm:p-7 transition-all flex flex-col justify-between gap-6",
                      isActive
                        ? "border-[#050505] bg-[#050505] text-[#F5F5F0] shadow-[6px_6px_0px_#00E5FF]"
                        : "border-black/20 bg-white/75 text-[#050505] hover:border-black"
                    )}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            "font-mono-code text-xs font-bold",
                            isActive ? "text-[#00E5FF]" : "text-zinc-600"
                          )}
                        >
                          CORNER {pillar.num}
                        </span>
                        <span className={isActive ? pillar.accent : "text-[#050505]"}>
                          {pillar.icon}
                        </span>
                      </div>
                      <h3 className="font-heading text-2xl sm:text-3xl font-bold uppercase">
                        {pillar.name}
                      </h3>
                      <p className={cn("text-xs sm:text-sm", isActive ? "text-zinc-300" : "text-zinc-700")}>
                        {pillar.subtitle}
                      </p>
                    </div>

                    <div
                      className={cn(
                        "flex items-center justify-between border-t pt-3 font-mono-code text-[11px]",
                        isActive ? "border-white/15" : "border-black/10"
                      )}
                    >
                      <span className={isActive ? "text-[#00FF88]" : "text-zinc-600"}>
                        {isActive ? "ACTIVE MATCHUP ✓" : "SELECT CORNER"}
                      </span>
                      <span className={isActive ? "text-zinc-300" : "text-zinc-700"}>
                        {pillar.coreSkills.length} AREAS
                      </span>
                    </div>
                  </button>
                </Tilt3D>
              );
            })}
          </div>

          <div className="h-2 w-full ruler-ticks-dark" />

          {/* Active Pillar Deep View */}
          <div className="border border-black/20 bg-[#050505] text-[#F5F5F0] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-code text-xs text-[#00E5FF]">
                  ACTIVE ECOSYSTEM // {activePillar.name.toUpperCase()}
                </p>
                <p className="text-sm text-zinc-300 mt-0.5">{activePillar.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCategories((v) => !v)}
                className="inline-flex items-center gap-1.5 border border-white/25 px-3.5 py-2 font-mono-code text-xs text-[#F5F5F0] hover:border-[#00E5FF] hover:text-[#00E5FF]"
              >
                {showAllCategories ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                <span>
                  {showAllCategories
                    ? "Collapse Full Resume Matrix"
                    : `Expand All ${skills.length} Resume Skills`}
                </span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {skills
                .filter((s) => (activePillar.categories as readonly string[]).includes(s.category))
                .map((skill) => {
                  const linked = skill.relatedProjects
                    .map((id) => projectById.get(id))
                    .filter((p): p is Project => Boolean(p));

                  return (
                    <div
                      key={skill.id}
                      className="card-3d border border-white/15 bg-[#101014] p-4 space-y-2.5 flex flex-col justify-between"
                    >
                      <div>
                        <p className="font-mono-code text-[10px] uppercase tracking-wider text-zinc-400">
                          {skill.category}
                        </p>
                        <h4 className="font-heading text-base font-bold text-[#F5F5F0] mt-0.5">
                          {skill.name}
                        </h4>
                        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                          {skill.description}
                        </p>
                      </div>

                      {linked.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                          {linked.slice(0, 2).map((p) => (
                            <Link
                              key={p.id}
                              href={`/projects/${p.slug}`}
                              className="font-mono-code text-[10px] text-[#00FF88] hover:underline"
                            >
                              ↗ {p.name}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
            </div>

            {showAllCategories ? (
              <div className="pt-6 border-t border-white/10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {groupedAll.map(([cat, items]) => (
                  <div key={cat} className="space-y-2">
                    <h4 className="font-mono-code text-xs uppercase tracking-wider text-[#00E5FF]">
                      {cat}
                    </h4>
                    <ul className="space-y-1 text-xs text-zinc-300">
                      {items.map((s) => (
                        <li key={s.id} className="flex items-center gap-2">
                          <span className="text-[#00FF88]">▸</span>
                          <span>{s.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* High-Contrast Technology Marquee */}
          <div className="border-y border-black/15 py-4 overflow-hidden">
            <div className="flex w-max animate-marquee-slow gap-8 font-heading text-lg sm:text-2xl font-bold uppercase tracking-wider text-[#050505]">
              {[...marqueeItems, ...marqueeItems].map((item, idx) => (
                <span key={`${item}-${idx}`} className="inline-flex items-center gap-6">
                  <span className={idx % 2 === 0 ? "text-[#050505]" : "opacity-45"}>{item}</span>
                  <span className="text-zinc-500">*</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
