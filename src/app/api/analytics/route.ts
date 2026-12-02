import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { checkRateLimit, getClientIp } from "@/lib/security";

const EventSchema = z.object({
  type: z.enum([
    "page_view",
    "resume_download",
    "github_click",
    "live_project_click",
    "certificate_view",
  ]),
  target: z.string().max(150).optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`analytics:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = EventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await trackAnalyticsEvent(parsed.data.type, parsed.data.target);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
