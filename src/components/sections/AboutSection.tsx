import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Terminal } from "lucide-react";
import { Tilt3D } from "@/components/common/Tilt3D";
import type { Profile } from "@/lib/schemas";

export function AboutSection({
  profile,
  stats,
}: {
  profile: Profile;
  stats: {
    totalProjects: number;
    liveProjects: number;
    totalCertifications: number;
    visualBadges: number;
    completedInternships: number;
    hackathonsParticipated: number;
    totalSkills: number;
  };
}) {
  const highlights = [
    { label: "Published Projects", value: String(stats.totalProjects).padStart(2, "0"), accent: "text-[#050505]" },
    { label: "Verified Certifications", value: String(stats.totalCertifications).padStart(2, "0"), accent: "text-[#050505]" },
    { label: "Coding & Dev Profiles", value: "06", accent: "text-[#00E5FF]" },
    { label: "Live Vercel Apps", value: String(stats.liveProjects).padStart(2, "0"), accent: "text-[#00FF88]" },
    { label: "Completed AI Traineeship", value: String(stats.completedInternships).padStart(2, "0"), accent: "text-[#F5F5F0]" },
  ];

  return (
    <section
      id="about"
      data-chapter="about"
      className="bg-[#050505] overflow-hidden"
    >
      <div className="paper-band paper-cut-top px-4 pt-20 pb-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-12">
          {/* Chapter Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-6">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-widest text-zinc-600">
                02 — ABOUT ME
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#050505] mt-1">
                Engineering Mindset.{" "}
                <span className="font-serif-editorial italic font-normal text-zinc-700 lowercase">
                  grounded in fundamentals.
                </span>
              </h2>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 border border-black/25 bg-white px-4 py-2 font-mono-code text-xs uppercase tracking-wider text-[#050505] hover:bg-[#050505] hover:text-[#F5F5F0] transition-colors"
            >
              <span>Full Profile Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Asymmetric Editorial Grid */}
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Portrait & Vertical Label */}
            <div className="lg:col-span-4 flex gap-4 items-start">
              <span
                aria-hidden="true"
                className="hidden sm:block font-mono-code text-[10px] uppercase tracking-[0.25em] text-zinc-500 [writing-mode:vertical-rl] rotate-180 pt-2"
              >
                ADITYA UNIVERSITY · B.TECH AI &amp; ML
              </span>
              <div className="w-full space-y-4 stage-3d" data-animate-3d>
                <Tilt3D maxTilt={8} scaleOnHover={1.015}>
                  <div className="relative aspect-[4/5] w-full overflow-hidden border-2 border-[#050505] bg-[#101014] shadow-[6px_6px_0px_#050505]">
                    <Image
                      src={profile.secondaryProfileImage || profile.profileImage}
                      alt={profile.fullName}
                      fill
                      sizes="(max-width: 1024px) 100vw, 360px"
                      className="object-cover object-top"
                    />
                  </div>
                </Tilt3D>
                <div className="card-3d border border-black/20 bg-[#050505] text-[#F5F5F0] p-4 font-mono-code text-xs space-y-1.5">
                  <p className="text-[#00FF88] flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>{profile.displayName}</span>
                  </p>
                  <p className="text-zinc-400">Location: {profile.location}</p>
                  <p className="text-zinc-400">Email: {profile.email}</p>
                </div>
              </div>
            </div>

            {/* Narrative + Dynamic Verified Metrics */}
            <div className="lg:col-span-8 space-y-8">
              <p className="font-heading text-xl sm:text-3xl font-semibold leading-snug text-[#050505]">
                I am an Artificial Intelligence and Machine Learning undergraduate at Aditya University,
                passionate about software engineering, intelligent applications and solving real-world
                problems through technology.
              </p>

              <div className="grid gap-6 sm:grid-cols-2 text-sm text-zinc-800 leading-relaxed">
                <p>
                  My technical interests include full-stack development, machine learning, computer vision,
                  REST API development, database systems and data analytics. I continuously strengthen my
                  problem-solving skills through competitive programming and hands-on project development.
                </p>
                <p>
                  I have experience leading academic project teams and developing applications involving
                  authentication, role-based access control, automated workflows, predictive analytics and
                  AI-powered features. My goal is to grow as a software and AI engineer while contributing
                  to reliable, scalable and meaningful technology solutions.
                </p>
              </div>

              {/* Verified Numerical Highlights Strip */}
              <div data-animate-3d className="grid grid-cols-2 sm:grid-cols-5 border border-[#050505] divide-y sm:divide-y-0 sm:divide-x divide-black/15">
                {highlights.map((h, idx) => (
                  <div
                    key={h.label}
                    className={`card-3d p-4 ${idx >= 2 ? "bg-[#050505] text-[#F5F5F0]" : "bg-white"}`}
                  >
                    <p className={`dot-matrix-counter font-mono-code text-3xl font-bold ${h.accent}`}>
                      {h.value}
                    </p>
                    <p
                      className={`font-mono-code text-[10px] uppercase tracking-wider mt-1 ${
                        idx >= 2 ? "text-zinc-400" : "text-zinc-600"
                      }`}
                    >
                      {h.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Verified Focus Matrix */}
              <div className="border-t border-black/15 pt-6 flex flex-wrap gap-2">
                {[
                  "Software Engineering",
                  "Artificial Intelligence",
                  "Machine Learning",
                  "Data Structures & Algorithms",
                  "Database Systems",
                  "Full-Stack Development",
                  "REST API Development",
                  "Data Analytics",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="border border-black/20 bg-white px-3 py-1.5 font-mono-code text-xs text-[#050505]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
