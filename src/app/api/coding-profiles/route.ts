import { NextResponse } from "next/server";
import { getCodingProfilesDashboardData } from "@/lib/coding-profiles";

export async function GET() {
  const profiles = await getCodingProfilesDashboardData();
  return NextResponse.json({
    ok: true,
    lastSyncedAt: new Date().toISOString(),
    profiles,
  });
}
