import Link from "next/link";
import { GraduationCap, Layers, ShieldCheck, Terminal, Trophy } from "lucide-react";
import { ProfileFrame } from "@/components/common/ProfileFrame";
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
  return (
    <section id="about" data-section="about" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
              01 // Developer Identity
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              About Me
            </h2>
          </div>
          <Link
            href="/about"
            className="font-mono-code text-xs text-cyan-300 hover:underline"
          >
            Open Full About Profile →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Glassmorphism Profile Card */}
          <div className="glass-card rounded-2xl p-6 sm:p-8 lg:col-span-7 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <ProfileFrame
                src={profile.profileImage}
                alt={profile.fullName}
                size="sm"
              />
              <div>
                <h3 className="font-heading text-xl font-bold text-white">
                  {profile.fullName}
                </h3>
                <p className="text-sm text-cyan-300 mt-0.5">{profile.title}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Aditya University · B.Tech AI &amp; ML (August 2024 – Expected 2028) · {profile.location}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                I am an Artificial Intelligence and Machine Learning undergraduate at Aditya University,
                passionate about software engineering, intelligent applications and solving real-world
                problems through technology.
              </p>
              <p>
                My technical interests include full-stack development, machine learning, computer vision,
                REST API development, database systems and data analytics. I continuously strengthen my
                problem-solving skills through competitive programming and hands-on project development.
              </p>
              <p>
                I have experience leading academic project teams and developing applications involving
                authentication, role-based access control, automated workflows, predictive analytics and
                AI-powered features.
              </p>
              <p className="text-slate-200">
                My goal is to grow as a software and AI engineer while contributing to reliable,
                scalable and meaningful technology solutions.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-heading text-2xl font-bold text-[#00F5FF]">
                  {stats.totalProjects}
                </p>
                <p className="text-xs text-slate-400">Total Projects</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-heading text-2xl font-bold text-purple-300">
                  {stats.totalCertifications}
                </p>
                <p className="text-xs text-slate-400">Certifications</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-heading text-2xl font-bold text-[#00FF88]">
                  {stats.completedInternships}
                </p>
                <p className="text-xs text-slate-400">AI Traineeship</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-heading text-2xl font-bold text-amber-300">
                  {stats.hackathonsParticipated}
                </p>
                <p className="text-xs text-slate-400">Hackathons Logged</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-heading text-2xl font-bold text-cyan-200">
                  {stats.liveProjects}
                </p>
                <p className="text-xs text-slate-400">Live Deployments</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-heading text-2xl font-bold text-emerald-300">
                  {stats.totalSkills}
                </p>
                <p className="text-xs text-slate-400">Verified Skills</p>
              </div>
            </div>
          </div>

          {/* Terminal-Inspired System Readout */}
          <div className="glass-panel rounded-2xl overflow-hidden lg:col-span-5 flex flex-col border border-emerald-500/30">
            <div className="flex items-center justify-between border-b border-slate-800 bg-black/80 px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono-code text-xs text-[#00FF88]">
                <Terminal className="h-3.5 w-3.5" />
                <span>visitor@charan-portfolio:~$ cat about.json</span>
              </div>
              <span className="font-mono-code text-[10px] text-slate-500">VERIFIED</span>
            </div>

            <div className="p-5 font-mono-code text-xs space-y-3 bg-black/75 flex-1 text-slate-300">
              <div>
                <span className="text-purple-400">&quot;focus_areas&quot;</span>: [
                <div className="pl-4 text-[#00FF88]">
                  &quot;Full-Stack Development &amp; REST APIs&quot;,<br />
                  &quot;Machine Learning &amp; Computer Vision&quot;,<br />
                  &quot;Generative AI &amp; LLMs&quot;,<br />
                  &quot;Database Systems &amp; Data Analytics&quot;
                </div>
                ],
              </div>
              <div>
                <span className="text-purple-400">&quot;education&quot;</span>:{" "}
                <span className="text-cyan-300">
                  &quot;B.Tech AI &amp; ML @ Aditya University (CGPA 7.50)&quot;
                </span>
              </div>
              <div>
                <span className="text-purple-400">&quot;experience&quot;</span>:{" "}
                <span className="text-cyan-300">
                  &quot;Artificial Intelligence Trainee @ Eduexpose Pvt. Ltd.&quot;
                </span>
              </div>
              <div>
                <span className="text-purple-400">&quot;objective&quot;</span>:{" "}
                <span className="text-amber-300">&quot;{profile.careerObjective}&quot;</span>
              </div>
              <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
                <Link
                  href="/experience"
                  className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-slate-200 hover:border-cyan-400/50"
                >
                  <Layers className="h-3.5 w-3.5 text-cyan-400" /> Experience
                </Link>
                <Link
                  href="/education"
                  className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-slate-200 hover:border-cyan-400/50"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-purple-400" /> Education
                </Link>
                <Link
                  href="/certifications"
                  className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-slate-200 hover:border-cyan-400/50"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#00FF88]" /> Badges ({stats.visualBadges})
                </Link>
                <Link
                  href="/achievements"
                  className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-slate-200 hover:border-cyan-400/50"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-300" /> Achievements
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
