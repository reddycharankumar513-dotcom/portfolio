import { NextRequest, NextResponse } from "next/server";
import { getGitHubDashboardData } from "@/lib/github";

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";
  const data = await getGitHubDashboardData(forceRefresh);
  return NextResponse.json(data);
}
