import { getAdminDb } from "./firebase-admin";

export type AnalyticsEventType =
  | "page_view"
  | "resume_download"
  | "github_click"
  | "live_project_click"
  | "certificate_view"
  | "contact_submission"
  | "ai_query";

export interface AnalyticsRecord {
  type: AnalyticsEventType;
  target?: string;
  createdAt: string;
}

export interface ContactRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  purpose: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  createdAt: string;
}

// Runtime memory store used only when Firestore is not configured
const runtimeEvents: AnalyticsRecord[] = [];
const runtimeContacts: ContactRecord[] = [];

export async function trackAnalyticsEvent(type: AnalyticsEventType, target?: string) {
  const record: AnalyticsRecord = {
    type,
    target: target?.slice(0, 180),
    createdAt: new Date().toISOString(),
  };

  const db = getAdminDb();
  if (db) {
    try {
      await db.collection("analytics").add(record);
      return;
    } catch {
      // Fall back to runtime memory if Firestore call fails
    }
  }
  runtimeEvents.push(record);
  if (runtimeEvents.length > 2000) runtimeEvents.shift();
}

export async function getAnalyticsSummary() {
  const db = getAdminDb();
  let events: AnalyticsRecord[] = runtimeEvents;

  if (db) {
    try {
      const snap = await db.collection("analytics").orderBy("createdAt", "desc").limit(1000).get();
      events = snap.docs.map((d) => d.data() as AnalyticsRecord);
    } catch {
      events = runtimeEvents;
    }
  }

  const counts: Record<AnalyticsEventType, number> = {
    page_view: 0,
    resume_download: 0,
    github_click: 0,
    live_project_click: 0,
    certificate_view: 0,
    contact_submission: 0,
    ai_query: 0,
  };

  const projectClicks = new Map<string, number>();

  for (const ev of events) {
    if (ev.type in counts) {
      counts[ev.type] += 1;
    }
    if ((ev.type === "live_project_click" || ev.type === "github_click" || ev.type === "page_view") && ev.target) {
      projectClicks.set(ev.target, (projectClicks.get(ev.target) ?? 0) + 1);
    }
  }

  const topTargets = Array.from(projectClicks.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([target, count]) => ({ target, count }));

  return {
    source: db ? "firestore" : "runtime-session",
    totalEvents: events.length,
    counts,
    topTargets,
    recentEvents: events.slice(0, 20),
  };
}

export async function saveContactMessage(input: Omit<ContactRecord, "id" | "read" | "archived" | "createdAt">) {
  const record: ContactRecord = {
    id: `msg_${Date.now()}`,
    ...input,
    read: false,
    archived: false,
    createdAt: new Date().toISOString(),
  };

  const db = getAdminDb();
  if (db) {
    const docRef = await db.collection("contactMessages").add({
      ...record,
    });
    return { ...record, id: docRef.id, storedIn: "firestore" as const };
  }

  runtimeContacts.unshift(record);
  return { ...record, storedIn: "runtime-memory" as const };
}

export async function getContactMessages(): Promise<ContactRecord[]> {
  const db = getAdminDb();
  if (db) {
    try {
      const snap = await db.collection("contactMessages").orderBy("createdAt", "desc").limit(200).get();
      return snap.docs.map((d) => ({ ...(d.data() as ContactRecord), id: d.id }));
    } catch {
      return runtimeContacts;
    }
  }
  return runtimeContacts;
}
