import type { Metadata } from "next";
import { getAllPublicPortfolioData, getCodingProfileEntries } from "@/lib/portfolio-data";
import { InteractiveResumeClient } from "@/components/resume/InteractiveResumeClient";

export const metadata: Metadata = {
  title: "Resume",
  description: "Interactive public resume and downloadable PDF for Charan Kumar Reddy Kondavaripalli.",
};

export default async function ResumePage() {
  const [data, codingProfiles] = await Promise.all([
    getAllPublicPortfolioData(),
    getCodingProfileEntries(false),
  ]);
  return (
    <section className="px-4 py-12 sm:px-6">
      <InteractiveResumeClient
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
    </section>
  );
}
