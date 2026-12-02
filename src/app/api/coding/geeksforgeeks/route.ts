import { NextRequest, NextResponse } from "next/server";
import { getCodingProfileEntries } from "@/lib/portfolio-data";
import { syncGeeksForGeeksProfile } from "@/lib/coding-sync";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const entries = await getCodingProfileEntries(true);
  const base = entries.find((e) => e.id === "geeksforgeeks");
  if (!base) {
    return NextResponse.json({ ok: false, error: "GeeksforGeeks profile not configured." }, { status: 404 });
  }
  const data = await syncGeeksForGeeksProfile(base, refresh);
  return NextResponse.json({ ok: true, profile: data });
}
