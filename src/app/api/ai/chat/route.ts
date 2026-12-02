import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { streamAiResponse } from "@/lib/ai-assistant";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { getPortfolioSettings } from "@/lib/portfolio-data";
import { checkRateLimit, getClientIp } from "@/lib/security";

const ChatRequestSchema = z.object({
  query: z.string().trim().min(1).max(1000),
  provider: z.enum(["auto", "openai", "anthropic", "groq"]).optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`ai:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many AI requests. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query." }, { status: 400 });
  }

  const settings = await getPortfolioSettings();
  if (!settings.enableAiAssistant) {
    return NextResponse.json(
      { error: "AI assistant is currently disabled by administrator settings." },
      { status: 503 }
    );
  }

  await trackAnalyticsEvent("ai_query", parsed.data.query.slice(0, 80));

  const preferred = parsed.data.provider ?? settings.aiProvider ?? "auto";
  const { provider, stream } = await streamAiResponse(parsed.data.query, preferred);

  return new NextResponse(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-AI-Provider": provider,
    },
  });
}
