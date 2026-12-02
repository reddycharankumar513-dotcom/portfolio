import type { Metadata } from "next";
import { getExperience } from "@/lib/portfolio-data";
import { ExperienceTimelineSection } from "@/components/sections/ExperienceTimelineSection";

export const metadata: Metadata = {
  title: "Experience",
  description: "Professional AI traineeship, leadership, and community roles of Charan Kumar Reddy.",
};

export default async function ExperiencePage() {
  const experience = await getExperience(false);
  return (
    <div className="pt-6">
      <ExperienceTimelineSection experience={experience} />
    </div>
  );
}
