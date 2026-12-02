import type { Metadata } from "next";
import { getGitHubDashboardData } from "@/lib/github";
import { GitHubDashboardClient } from "@/components/sections/GitHubDashboardClient";

export const metadata: Metadata = {
  title: "GitHub Dashboard",
  description: "Live GitHub repositories, language distribution, and activity metrics for reddycharankumar513-dotcom.",
};

export default async function GitHubPage() {
  const initialData = await getGitHubDashboardData(false);

  return (
    <section className="px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00FF88]">
            GitHub Analytics // Live Sync
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white mt-1">
            GitHub Repository Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Public repository statistics, language breakdown, and synchronization status.
          </p>
        </div>
        <GitHubDashboardClient initialData={initialData} />
      </div>
    </section>
  );
}
