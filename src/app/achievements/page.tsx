import type { Metadata } from "next";
import { getAchievements, getSocialLinks } from "@/lib/portfolio-data";
import { AchievementsSection } from "@/components/sections/AchievementsSection";
import { CodingProfilesDashboard } from "@/components/sections/CodingProfilesDashboard";

export const metadata: Metadata = {
  title: "Achievements & Leadership",
  description: "Hackathons, leadership roles, NSS coordination, and competitive coding profiles.",
};

export default async function AchievementsPage() {
  const [achievements, socialLinks] = await Promise.all([
    getAchievements(false),
    getSocialLinks(false),
  ]);
  const codingLinks = socialLinks.filter((s) => s.category === "coding");

  return (
    <div className="pt-6">
      <AchievementsSection achievements={achievements} codingLinks={codingLinks} />
      <CodingProfilesDashboard />
    </div>
  );
}
