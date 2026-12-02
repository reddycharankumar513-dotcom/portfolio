import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { getAllowedAdminEmails, recordAuditLog } from "@/lib/security";

export async function POST(req: NextRequest) {
  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return NextResponse.json(
      { ok: false, error: "Firebase Admin SDK is not configured on the server." },
      { status: 503 }
    );
  }

  let body: { idToken?: string };
  try {
    body = (await req.json()) as { idToken?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  if (!body.idToken) {
    return NextResponse.json({ ok: false, error: "Missing Firebase ID token." }, { status: 400 });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(body.idToken, true);
    const email = (decoded.email ?? "").toLowerCase();
    const allowed = getAllowedAdminEmails();
    const db = getAdminDb();

    let dbEnabled = false;
    if (db && email) {
      const adminDoc = await db.collection("administrators").doc(email).get();
      dbEnabled = Boolean(adminDoc.exists && adminDoc.data()?.enabled === true);
    }

    if (!email || (!allowed.includes(email) && !dbEnabled)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden: account is not an authorized administrator." },
        { status: 403 }
      );
    }

    await recordAuditLog("admin_login", email, { uid: decoded.uid });

    const res = NextResponse.json({ ok: true, email });
    res.cookies.set("__session", body.idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid or expired Firebase ID token." }, { status: 401 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("__session");
  return res;
}
