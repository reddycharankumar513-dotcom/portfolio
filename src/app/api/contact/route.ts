import { NextRequest, NextResponse } from "next/server";
import { ContactSubmissionSchema } from "@/lib/schemas";
import { saveContactMessage, trackAnalyticsEvent } from "@/lib/analytics";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { env } from "@/lib/env";
import { sanitizeText } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`contact:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = ContactSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid form fields.";
    return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
  }

  const data = parsed.data;
  // Honeypot anti-spam check
  if (data.website && data.website.length > 0) {
    return NextResponse.json({ ok: true, message: "Thank you for reaching out." });
  }

  const saved = await saveContactMessage({
    name: sanitizeText(data.name),
    email: data.email.trim(),
    organization: sanitizeText(data.organization),
    purpose: data.purpose,
    subject: sanitizeText(data.subject),
    message: sanitizeText(data.message),
  });

  await trackAnalyticsEvent("contact_submission", data.purpose);

  // Optional Resend email dispatch when EMAIL_API_KEY is configured
  let emailDelivered = false;
  if (env.EMAIL_API_KEY) {
    try {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.EMAIL_API_KEY}`,
        },
        body: JSON.stringify({
          from: "Portfolio Contact <onboarding@resend.dev>",
          to: [env.CONTACT_RECIPIENT_EMAIL],
          subject: `[Portfolio · ${data.purpose}] ${data.subject}`,
          text: `From: ${data.name} <${data.email}>\nOrganization: ${data.organization || "N/A"}\nPurpose: ${data.purpose}\n\n${data.message}`,
        }),
      });
      emailDelivered = emailRes.ok;
    } catch {
      emailDelivered = false;
    }
  }

  return NextResponse.json({
    ok: true,
    id: saved.id,
    storedIn: saved.storedIn,
    emailDelivered,
    message:
      saved.storedIn === "firestore"
        ? "Your message has been securely saved and queued for Charan Kumar Reddy."
        : "Message validated and recorded in the current session. For guaranteed email delivery when Firebase/Email keys are unset, you may also reach out directly at charankumarreddy149@gmail.com.",
  });
}
