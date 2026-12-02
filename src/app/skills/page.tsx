import type { Metadata } from "next";
import { getAllPublicPortfolioData } from "@/lib/portfolio-data";
import { SkillsBentoSection } from "@/components/sections/SkillsBentoSection";

export const metadata: Metadata = {
  title: "Skills",
  description: "Technical skills across AI/ML, Generative AI, Full-Stack Web, Databases, and Cloud.",
};

export default async function SkillsPage() {
  const data = await getAllPublicPortfolioData();
  return (
    <div className="pt-6">
      <SkillsBentoSection skills={data.skills} projects={data.projects} />
    </div>
  );
}
