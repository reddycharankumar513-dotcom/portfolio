import type { Metadata } from "next";
import { getAllPublicPortfolioData } from "@/lib/portfolio-data";
import { AboutSection } from "@/components/sections/AboutSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceTimelineSection } from "@/components/sections/ExperienceTimelineSection";

export const metadata: Metadata = {
  title: "About",
  description: "Background, education, experience, and career objective of Charan Kumar Reddy Kondavaripalli.",
};

export default async function AboutPage() {
  const data = await getAllPublicPortfolioData();

  return (
    <div className="pt-6">
      <AboutSection profile={data.profile} stats={data.stats} />
      <ExperienceTimelineSection experience={data.experience} />
      <EducationSection education={data.education} />
    </div>
  );
}
