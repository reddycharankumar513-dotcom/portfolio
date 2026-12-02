import { NextRequest, NextResponse } from "next/server";
import { getUnifiedCodingSummary } from "@/lib/coding-sync";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const summary = await getUnifiedCodingSummary(refresh);
  return NextResponse.json({ ok: true, ...summary });
}
