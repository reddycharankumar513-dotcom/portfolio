import type { Metadata } from "next";
import { getUnifiedCodingSummary } from "@/lib/coding-sync";
import { CodingProfilesFullDashboard } from "@/components/coding/CodingProfilesFullDashboard";

export const metadata: Metadata = {
  title: "Coding Profiles & Developer Analytics",
  description:
    "Unified developer and competitive coding analytics across LeetCode, HackerRank, CodeChef, GeeksforGeeks, GitHub, and LinkedIn for Charan Kumar Reddy Kondavaripalli.",
};

export const revalidate = 900;

export default async function CodingProfilesPage() {
  const summary = await getUnifiedCodingSummary(false);

  return (
    <section className="px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <CodingProfilesFullDashboard initialData={summary} />
      </div>
    </section>
  );
}
