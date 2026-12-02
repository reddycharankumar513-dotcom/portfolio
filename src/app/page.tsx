import Link from "next/link";
import { Github, Terminal } from "lucide-react";
import { getAllPublicPortfolioData, getCodingProfileEntries } from "@/lib/portfolio-data";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SelectedWorkShowcase } from "@/components/sections/SelectedWorkShowcase";
import { TechnicalExpertiseSection } from "@/components/sections/TechnicalExpertiseSection";
import { EngineeringProcessSection } from "@/components/sections/EngineeringProcessSection";
import { CareerTimelineSection } from "@/components/sections/CareerTimelineSection";
import { RecognitionExhibitionSection } from "@/components/sections/RecognitionExhibitionSection";
import { CodingProfilesPreview } from "@/components/coding/CodingProfilesPreview";
import { InteractiveTerminal } from "@/components/terminal/InteractiveTerminal";
import { ContactSection } from "@/components/sections/ContactSection";

export default async function HomePage() {
  const [data, codingProfiles] = await Promise.all([
    getAllPublicPortfolioData(),
    getCodingProfileEntries(false),
  ]);

  return (
    <div>
      {/* 01 — Introduction */}
      <HeroSection
        profile={data.profile}
        stats={{
          totalProjects: data.stats.totalProjects,
          liveProjects: data.stats.liveProjects,
          totalCertifications: data.stats.totalCertifications,
          visualBadges: data.stats.visualBadges,
        }}
      />

      {/* 02 — About Me */}
      <AboutSection profile={data.profile} stats={data.stats} />

      {/* 03 — Selected Work */}
      <SelectedWorkShowcase projects={data.projects} />

      {/* 04 — Technical Expertise */}
      <TechnicalExpertiseSection skills={data.skills} projects={data.projects} />

      {/* 05 — Engineering Process (Mission Control) */}
      <EngineeringProcessSection />

      {/* 06 — Experience & Education */}
      <CareerTimelineSection experience={data.experience} education={data.education} />

      {/* 07 — Certifications & Achievements */}
      <RecognitionExhibitionSection
        certifications={data.certifications}
        achievements={data.achievements}
      />

      {/* 08 — Coding Profiles */}
      <CodingProfilesPreview profiles={codingProfiles} />

      {/* 09 — Developer Terminal */}
      <section
        id="terminal"
        data-chapter="terminal"
        className="bg-[#050505] border-t border-white/10 px-4 py-20 sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
                09 — DEVELOPER TERMINAL
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5F5F0] mt-1">
                Interactive Shell
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Query verified projects, skills, certifications, coding profiles, and resume using CLI commands.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/terminal"
                className="inline-flex items-center gap-1.5 border border-[#00FF88]/40 bg-[#00FF88]/10 px-4 py-2 font-mono-code text-xs text-[#00FF88] hover:bg-[#00FF88]/20"
              >
                <Terminal className="h-3.5 w-3.5" /> Full Terminal
              </Link>
              <Link
                href="/coding-profiles"
                className="inline-flex items-center gap-1.5 border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-4 py-2 font-mono-code text-xs text-[#00E5FF] hover:bg-[#00E5FF]/20"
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

      {/* 10 — Contact */}
      <ContactSection profile={data.profile} socialLinks={data.socialLinks} />
    </div>
  );
}
