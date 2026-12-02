import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getAnalyticsSummary, getContactMessages } from "@/lib/analytics";
import { getIntegrationStatus } from "@/lib/env";
import {
  getAchievements,
  getCertifications,
  getCodingProfileEntries,
  getEducation,
  getExperience,
  getPortfolioSettings,
  getProfile,
  getProjects,
  getSkills,
  getSocialLinks,
} from "@/lib/portfolio-data";
import { verifyAdminRequest } from "@/lib/security";
import { fetchVercelDeployments } from "@/lib/vercel";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) {
    const status = auth.reason?.includes("not configured") ? 503 : 401;
    return NextResponse.json({ ok: false, error: auth.reason }, { status });
  }

  const [
    profile,
    projects,
    skills,
    experience,
    education,
    certifications,
    achievements,
    socialLinks,
    codingProfiles,
    settings,
    analytics,
    messages,
    vercel,
  ] = await Promise.all([
    getProfile(),
    getProjects(true),
    getSkills(true),
    getExperience(true),
    getEducation(true),
    getCertifications(true),
    getAchievements(true),
    getSocialLinks(true),
    getCodingProfileEntries(true),
    getPortfolioSettings(),
    getAnalyticsSummary(),
    getContactMessages(),
    fetchVercelDeployments(),
  ]);

  let importReport: unknown = null;
  try {
    const reportPath = path.join(process.cwd(), "data", "import-report.json");
    if (fs.existsSync(reportPath)) {
      importReport = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
    }
  } catch {
    importReport = null;
  }

  return NextResponse.json({
    ok: true,
    adminEmail: auth.email,
    integrations: getIntegrationStatus(),
    profile,
    projects,
    skills,
    experience,
    education,
    certifications,
    achievements,
    socialLinks,
    codingProfiles,
    settings,
    analytics,
    messages,
    vercel,
    importReport,
  });
}
