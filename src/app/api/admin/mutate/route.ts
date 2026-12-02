import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import {
  AchievementSchema,
  CertificationSchema,
  CodingProfileEntrySchema,
  EducationSchema,
  ExperienceSchema,
  PortfolioSettingsSchema,
  ProfileSchema,
  ProjectSchema,
  SkillItemSchema,
} from "@/lib/schemas";
import { recordAuditLog, verifyAdminRequest } from "@/lib/security";

const MutateRequestSchema = z.object({
  collection: z.enum([
    "publicProfile",
    "projects",
    "skills",
    "certifications",
    "codingProfiles",
    "experiences",
    "education",
    "achievements",
    "portfolioSettings",
    "contactMessages",
  ]),
  action: z.enum(["upsert", "delete", "markRead", "archive"]),
  id: z.string().min(1).max(120),
  payload: z.record(z.unknown()).optional(),
});

function validatePayload(collection: string, payload: Record<string, unknown>) {
  switch (collection) {
    case "publicProfile":
      return ProfileSchema.parse(payload);
    case "projects":
      return ProjectSchema.parse(payload);
    case "skills":
      return SkillItemSchema.parse(payload);
    case "certifications":
      return CertificationSchema.parse(payload);
    case "codingProfiles":
      return CodingProfileEntrySchema.parse(payload);
    case "experiences":
      return ExperienceSchema.parse(payload);
    case "education":
      return EducationSchema.parse(payload);
    case "achievements":
      return AchievementSchema.parse(payload);
    case "portfolioSettings":
      return PortfolioSettingsSchema.parse(payload);
    default:
      return payload;
  }
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) {
    const status = auth.reason?.includes("not configured") ? 503 : 401;
    return NextResponse.json({ ok: false, error: auth.reason }, { status });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json(
      { ok: false, error: "Firestore Admin SDK is not configured." },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = MutateRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid mutation request." }, { status: 400 });
  }

  const { collection, action, id, payload } = parsed.data;
  const docRef = db.collection(collection).doc(id);

  try {
    if (action === "delete") {
      await docRef.delete();
      await recordAuditLog("delete", auth.email!, { collection, id });
      return NextResponse.json({ ok: true });
    }

    if (collection === "contactMessages" && (action === "markRead" || action === "archive")) {
      await docRef.update(
        action === "markRead" ? { read: true } : { archived: true }
      );
      await recordAuditLog(action, auth.email!, { collection, id });
      return NextResponse.json({ ok: true });
    }

    if (!payload) {
      return NextResponse.json({ ok: false, error: "Missing payload for upsert." }, { status: 400 });
    }

    const validated = validatePayload(collection, { ...payload, id });
    await docRef.set(validated, { merge: true });
    await recordAuditLog("upsert", auth.email!, { collection, id });
    return NextResponse.json({ ok: true, data: validated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Validation or database error.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
