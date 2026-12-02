import Link from "next/link";
import { Github, Terminal } from "lucide-react";
import { getAllPublicPortfolioData, getCodingProfileEntries } from "@/lib/portfolio-data";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsBentoSection } from "@/components/sections/SkillsBentoSection";
import { ProjectsShowcaseSection } from "@/components/sections/ProjectsShowcaseSection";
import { ExperienceTimelineSection } from "@/components/sections/ExperienceTimelineSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { CertificationsGallerySection } from "@/components/sections/CertificationsGallerySection";
import { AchievementsSection } from "@/components/sections/AchievementsSection";
import { CodingProfilesPreview } from "@/components/coding/CodingProfilesPreview";
import { InteractiveTerminal } from "@/components/terminal/InteractiveTerminal";
import { ContactSection } from "@/components/sections/ContactSection";

export default async function HomePage() {
  const [data, codingProfiles] = await Promise.all([
    getAllPublicPortfolioData(),
    getCodingProfileEntries(false),
  ]);
  const codingLinks = data.socialLinks.filter((s) => s.category === "coding");

  return (
    <div className="space-y-4">
      <HeroSection
        profile={data.profile}
        stats={{
          totalProjects: data.stats.totalProjects,
          liveProjects: data.stats.liveProjects,
          totalCertifications: data.stats.totalCertifications,
          visualBadges: data.stats.visualBadges,
        }}
      />

      <AboutSection profile={data.profile} stats={data.stats} />

      <SkillsBentoSection skills={data.skills} projects={data.projects} />

      <ProjectsShowcaseSection projects={data.projects} previewLimit={9} />

      <ExperienceTimelineSection experience={data.experience} />

      <EducationSection education={data.education} />

      <CertificationsGallerySection certifications={data.certifications} previewLimit={8} />

      <AchievementsSection achievements={data.achievements} codingLinks={codingLinks} />

      <CodingProfilesPreview profiles={codingProfiles} />

      {/* Interactive Terminal Section */}
      <section id="terminal" data-section="terminal" className="px-4 py-20 sm:px-6 bg-[#070818]/60">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
                09 // Interactive Developer Terminal
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
                Portfolio OS Terminal
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Query Charan&apos;s verified projects, skills, badges, coding profiles, and resume right from the command line.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/terminal"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs font-mono-code text-[#00FF88] hover:bg-emerald-500/20"
              >
                <Terminal className="h-3.5 w-3.5" /> Full Terminal Page
              </Link>
              <Link
                href="/coding-profiles"
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 text-xs font-mono-code text-cyan-300 hover:bg-cyan-400/20"
              >
                <Github className="h-3.5 w-3.5" /> Coding Analytics
              </Link>
            </div>
          </div>

          <InteractiveTerminal
            data={{
              profile: data.profile,
              projects: data.projects,
              skills: data.skills,
              experience: data.experience,
              education: data.education,
              certifications: data.certifications,
              achievements: data.achievements,
              socialLinks: data.socialLinks,
              codingProfiles,
            }}
          />
        </div>
      </section>

      <ContactSection profile={data.profile} socialLinks={data.socialLinks} />
    </div>
  );
}
