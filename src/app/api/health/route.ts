import { NextResponse } from "next/server";
import { getIntegrationStatus } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    integrations: getIntegrationStatus(),
  });
}
