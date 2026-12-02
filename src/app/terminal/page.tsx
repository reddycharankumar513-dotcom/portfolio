import type { Metadata } from "next";
import { getAllPublicPortfolioData, getCodingProfileEntries } from "@/lib/portfolio-data";
import { InteractiveTerminal } from "@/components/terminal/InteractiveTerminal";

export const metadata: Metadata = {
  title: "Interactive Terminal",
  description: "Developer terminal interface for exploring Charan Kumar Reddy's portfolio.",
};

export default async function TerminalPage() {
  const [data, codingProfiles] = await Promise.all([
    getAllPublicPortfolioData(),
    getCodingProfileEntries(false),
  ]);
  return (
    <section className="px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
            Simulated Developer Shell
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white mt-1">
            Interactive Portfolio Terminal
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Run commands like <code>whoami</code>, <code>coding --stats</code>, <code>leetcode</code>, <code>contests</code>, <code>projects</code>, <code>badges</code>, or <code>resume</code>.
          </p>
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
  );
}
