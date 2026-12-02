import { NextRequest, NextResponse } from "next/server";
import { getCodingProfileEntries } from "@/lib/portfolio-data";
import { syncHackerRankProfile } from "@/lib/coding-sync";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const entries = await getCodingProfileEntries(true);
  const base = entries.find((e) => e.id === "hackerrank");
  if (!base) {
    return NextResponse.json({ ok: false, error: "HackerRank profile not configured." }, { status: 404 });
  }
  const data = await syncHackerRankProfile(base, refresh);
  return NextResponse.json({ ok: true, profile: data });
}
