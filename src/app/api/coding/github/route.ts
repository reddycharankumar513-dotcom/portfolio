import { NextRequest, NextResponse } from "next/server";
import { getCodingProfileEntries } from "@/lib/portfolio-data";
import { syncGitHubExtended } from "@/lib/coding-sync";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const entries = await getCodingProfileEntries(true);
  const base = entries.find((e) => e.id === "github");
  if (!base) {
    return NextResponse.json({ ok: false, error: "GitHub profile not configured." }, { status: 404 });
  }
  const data = await syncGitHubExtended(base, refresh);
  return NextResponse.json({ ok: true, ...data });
}
