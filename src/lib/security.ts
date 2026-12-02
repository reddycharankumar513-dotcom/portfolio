import type { NextRequest } from "next/server";
import { env } from "./env";
import { getAdminAuth, getAdminDb } from "./firebase-admin";

interface RateRecord {
  count: number;
  resetAt: number;
}

const rateStore = new Map<string, RateRecord>();

export function checkRateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const current = rateStore.get(key);
  if (!current || current.resetAt <= now) {
    const next = { count: 1, resetAt: now + windowMs };
    rateStore.set(key, next);
    return { allowed: true, remaining: maxRequests - 1, resetAt: next.resetAt };
  }
  if (current.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }
  current.count += 1;
  return { allowed: true, remaining: maxRequests - current.count, resetAt: current.resetAt };
}

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "127.0.0.1";
}

export function getAllowedAdminEmails(): string[] {
  return env.ADMIN_ALLOWED_EMAILS.split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function verifyAdminRequest(req: NextRequest): Promise<{
  authorized: boolean;
  email?: string;
  reason?: string;
}> {
  const authHeader = req.headers.get("authorization");
  const cookieToken = req.cookies.get("__session")?.value;
  const idToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : cookieToken;

  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return {
      authorized: false,
      reason: "Firebase Admin SDK is not configured on the server.",
    };
  }
  if (!idToken) {
    return { authorized: false, reason: "Missing authentication token." };
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const email = (decoded.email ?? "").toLowerCase();
    const allowed = getAllowedAdminEmails();
    const db = getAdminDb();

    let dbEnabled = false;
    if (db && email) {
      const adminDoc = await db.collection("administrators").doc(email).get();
      dbEnabled = Boolean(adminDoc.exists && adminDoc.data()?.enabled === true);
    }

    if (!email || (!allowed.includes(email) && !dbEnabled)) {
      return { authorized: false, reason: "Account is not authorized as an administrator." };
    }
    return { authorized: true, email };
  } catch {
    return { authorized: false, reason: "Invalid or expired authentication token." };
  }
}

export async function recordAuditLog(action: string, actorEmail: string, details: Record<string, unknown>) {
  const db = getAdminDb();
  if (!db) return;
  try {
    await db.collection("auditLogs").add({
      action,
      actorEmail,
      details,
      createdAt: new Date().toISOString(),
    });
  } catch {
    // Non-blocking audit log write
  }
}
