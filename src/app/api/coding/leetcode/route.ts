import { NextRequest, NextResponse } from "next/server";
import { getCodingProfileEntries } from "@/lib/portfolio-data";
import { syncLeetCodeProfile } from "@/lib/coding-sync";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const entries = await getCodingProfileEntries(true);
  const base = entries.find((e) => e.id === "leetcode");
  if (!base) {
    return NextResponse.json({ ok: false, error: "LeetCode profile not configured." }, { status: 404 });
  }
  const data = await syncLeetCodeProfile(base, refresh);
  return NextResponse.json({ ok: true, profile: data });
}
