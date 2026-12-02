"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bot,
  Briefcase,
  Check,
  Code2,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Settings,
  User,
} from "lucide-react";
import type {
  Achievement,
  Certification,
  CodingProfileEntry,
  Education,
  Experience,
  PortfolioSettings,
  Profile,
  Project,
  SkillItem,
} from "@/lib/schemas";
import type { ContactRecord } from "@/lib/analytics";

export type AdminSection =
  | "dashboard"
  | "profile"
  | "projects"
  | "skills"
  | "certifications"
  | "coding-profiles"
  | "resume"
  | "experience"
  | "analytics"
  | "ai"
  | "settings";

interface OverviewResponse {
  ok: boolean;
  adminEmail: string;
  integrations: Record<string, boolean>;
  profile: Profile;
  projects: Project[];
  skills: SkillItem[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  achievements: Achievement[];
  codingProfiles: CodingProfileEntry[];
  settings: PortfolioSettings;
  analytics: {
    source: string;
    totalEvents: number;
    counts: Record<string, number>;
    topTargets: Array<{ target: string; count: number }>;
  };
  messages: ContactRecord[];
  vercel: {
    configured: boolean;
    projects: Array<{
      id: string;
      name: string;
      status: string;
      productionUrl: string | null;
      alreadyImported: boolean;
    }>;
    warning?: string;
  };
  importReport?: {
    flags?: Array<{ severity: string; area: string; message: string }>;
  };
}

const ADMIN_NAV: Array<{ id: AdminSection; label: string; href: string; icon: React.ReactNode }> = [
  { id: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "profile", label: "Profile", href: "/admin/profile", icon: <User className="h-4 w-4" /> },
  { id: "projects", label: "Projects", href: "/admin/projects", icon: <FolderGit2 className="h-4 w-4" /> },
  { id: "skills", label: "Skills", href: "/admin/skills", icon: <Code2 className="h-4 w-4" /> },
  { id: "certifications", label: "Certifications", href: "/admin/certifications", icon: <Award className="h-4 w-4" /> },
  { id: "coding-profiles", label: "Coding Profiles", href: "/admin/coding-profiles", icon: <Code2 className="h-4 w-4" /> },
  { id: "resume", label: "Resume", href: "/admin/resume", icon: <FileText className="h-4 w-4" /> },
  { id: "experience", label: "Experience & Edu", href: "/admin/experience", icon: <Briefcase className="h-4 w-4" /> },
  { id: "analytics", label: "Analytics & Inbox", href: "/admin/analytics", icon: <BarChart3 className="h-4 w-4" /> },
  { id: "ai", label: "AI Assistant", href: "/admin/ai", icon: <Bot className="h-4 w-4" /> },
  { id: "settings", label: "Settings", href: "/admin/settings", icon: <Settings className="h-4 w-4" /> },
];

export function AdminPortalClient({ section }: { section: AdminSection }) {
  const router = useRouter();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = (await res.json()) as OverviewResponse & { error?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.error ?? "Unauthorized. Please sign in as administrator.");
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setAuthError("Failed to verify administrator session.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function mutate(
    collection: string,
    action: "upsert" | "delete" | "markRead" | "archive",
    id: string,
    payload?: Record<string, unknown>
  ) {
    setStatusMsg("");
    const res = await fetch("/api/admin/mutate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collection, action, id, payload }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setStatusMsg(`Error: ${json.error ?? "Mutation failed."}`);
      return;
    }
    setStatusMsg("Saved to Firestore successfully.");
    await loadOverview();
  }

  async function handleSignOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="px-4 py-20 text-center font-mono-code text-sm text-cyan-300">
        Verifying administrator authorization...
      </div>
    );
  }

  if (authError || !data) {
    return (
      <div className="px-4 py-16 sm:px-6 flex justify-center">
        <div className="glass-panel max-w-lg w-full rounded-2xl p-6 sm:p-8 space-y-4 border border-amber-400/35">
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 text-amber-300" />
            <h1 className="font-heading text-xl font-bold text-white">
              Administrator Access Required
            </h1>
          </div>
          <p className="text-sm text-slate-300">{authError}</p>
          <div className="flex gap-3 pt-2">
            <Link
              href="/admin/login"
              className="rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-slate-950"
            >
              Go to Admin Login
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="glass-panel rounded-2xl p-4 lg:col-span-3 h-fit space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <p className="font-mono-code text-[11px] text-[#00FF88]">AUTHENTICATED ADMIN</p>
            <p className="text-xs text-slate-300 truncate mt-0.5">{data.adminEmail}</p>
          </div>
          <nav className="space-y-1">
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                  section === item.id
                    ? "bg-cyan-400/15 text-[#00F5FF] border border-cyan-400/35"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-6">
          {statusMsg ? (
            <div className="rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2.5 text-xs text-cyan-200 flex items-center gap-2">
              <Check className="h-4 w-4" />
              <span>{statusMsg}</span>
            </div>
          ) : null}

          {section === "dashboard" ? (
            <div className="space-y-6">
              <div className="glass-panel rounded-2xl p-6">
                <h1 className="font-heading text-2xl font-bold text-white">Admin Overview</h1>
                <p className="text-xs text-slate-400 mt-1">
                  Manage verified portfolio records, integrations, analytics, and messages.
                </p>
                <div className="grid gap-4 sm:grid-cols-4 mt-5">
                  <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                    <p className="text-xs text-slate-400">Projects</p>
                    <p className="font-heading text-2xl font-bold text-[#00F5FF]">{data.projects.length}</p>
                  </div>
                  <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                    <p className="text-xs text-slate-400">Certifications</p>
                    <p className="font-heading text-2xl font-bold text-purple-300">{data.certifications.length}</p>
                  </div>
                  <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                    <p className="text-xs text-slate-400">Collected Events</p>
                    <p className="font-heading text-2xl font-bold text-[#00FF88]">{data.analytics.totalEvents}</p>
                  </div>
                  <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4">
                    <p className="text-xs text-slate-400">Inbox Messages</p>
                    <p className="font-heading text-2xl font-bold text-amber-300">{data.messages.length}</p>
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6 space-y-3">
                <h2 className="font-heading text-base font-bold text-white">Integration Status</h2>
                <div className="grid gap-2 sm:grid-cols-4">
                  {Object.entries(data.integrations).map(([k, enabled]) => (
                    <div
                      key={k}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-300">{k}</span>
                      <span className={enabled ? "text-[#00FF88]" : "text-slate-500"}>
                        {enabled ? "Configured" : "Not Set"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {data.importReport?.flags ? (
                <div className="glass-panel rounded-2xl p-6 space-y-3">
                  <h2 className="font-heading text-base font-bold text-white">
                    Data Import &amp; Review Flags ({data.importReport.flags.length})
                  </h2>
                  <div className="space-y-2 text-xs">
                    {data.importReport.flags.map((f, i) => (
                      <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                        <span className="font-mono-code text-amber-300 mr-2">[{f.severity.toUpperCase()}]</span>
                        <strong className="text-white mr-1.5">{f.area}:</strong>
                        <span className="text-slate-300">{f.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {section === "profile" ? (
            <ProfileEditor profile={data.profile} onSave={(p) => mutate("publicProfile", "upsert", "primary", p)} />
          ) : null}

          {section === "projects" ? (
            <div className="space-y-4">
              <div className="glass-panel rounded-2xl p-6 flex items-center justify-between">
                <div>
                  <h1 className="font-heading text-xl font-bold text-white">Projects Management</h1>
                  <p className="text-xs text-slate-400">
                    Toggle featured/published visibility or inspect Vercel sync status.
                  </p>
                </div>
                <span className="font-mono-code text-xs text-cyan-300">
                  Vercel API: {data.vercel.configured ? "Connected" : "JSON Fallback"}
                </span>
              </div>
              <div className="space-y-3">
                {data.projects.map((p) => (
                  <div key={p.id} className="glass-panel rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-white">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.category} · {p.status}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => mutate("projects", "upsert", p.id, { ...p, featured: !p.featured })}
                        className={`rounded-lg px-3 py-1.5 text-xs border ${
                          p.featured ? "border-purple-400 text-purple-200 bg-purple-500/20" : "border-slate-700 text-slate-400"
                        }`}
                      >
                        {p.featured ? "Featured" : "Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mutate("projects", "upsert", p.id, { ...p, published: !p.published })}
                        className={`rounded-lg px-3 py-1.5 text-xs border ${
                          p.published ? "border-emerald-400 text-[#00FF88] bg-emerald-500/15" : "border-slate-700 text-slate-400"
                        }`}
                      >
                        {p.published ? "Published" : "Hidden"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "skills" ? (
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h1 className="font-heading text-xl font-bold text-white">Skills Management ({data.skills.length})</h1>
              <div className="grid gap-3 sm:grid-cols-2">
                {data.skills.map((s) => (
                  <div key={s.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">{s.name}</p>
                      <p className="text-[11px] text-slate-400">{s.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => mutate("skills", "upsert", s.id, { ...s, published: !s.published })}
                      className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-cyan-300"
                    >
                      {s.published ? "Visible" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "certifications" ? (
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h1 className="font-heading text-xl font-bold text-white">
                Certifications &amp; Badges ({data.certifications.length})
              </h1>
              <div className="space-y-2.5">
                {data.certifications.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{c.title}</p>
                      <p className="text-xs text-slate-400">{c.organization} · {c.credentialType}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => mutate("certifications", "upsert", c.id, { ...c, published: !c.published })}
                      className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-cyan-300"
                    >
                      {c.published ? "Published" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "resume" ? (
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h1 className="font-heading text-xl font-bold text-white">Resume Management</h1>
              <p className="text-sm text-slate-300">
                Active Public Resume: <span className="text-[#00F5FF]">{data.profile.resumeUrl}</span>
              </p>
              {data.profile.previousResumeUrl ? (
                <p className="text-xs text-slate-400">
                  Archived Version: {data.profile.previousResumeUrl}
                </p>
              ) : null}
              <Link href="/resume" className="inline-block rounded-xl bg-cyan-400/15 border border-cyan-400/40 px-4 py-2 text-xs text-cyan-300">
                Preview Public /resume Page ↗
              </Link>
            </div>
          ) : null}

          {section === "experience" ? (
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <h1 className="font-heading text-xl font-bold text-white">
                Experience, Education &amp; Achievements
              </h1>
              <div className="space-y-3">
                {data.experience.map((e) => (
                  <div key={e.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">{e.position} — {e.organization}</p>
                      <p className="text-xs text-slate-400">{e.startDate} – {e.endDate} · {e.status}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => mutate("experiences", "upsert", e.id, { ...e, published: !e.published })}
                      className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-cyan-300"
                    >
                      {e.published ? "Visible" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {section === "analytics" ? (
            <div className="space-y-6">
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h1 className="font-heading text-xl font-bold text-white">
                  Real Collected Analytics ({data.analytics.source})
                </h1>
                <div className="grid gap-3 sm:grid-cols-4">
                  {Object.entries(data.analytics.counts).map(([k, val]) => (
                    <div key={k} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                      <p className="text-[11px] font-mono-code text-slate-400">{k}</p>
                      <p className="font-heading text-2xl font-bold text-[#00F5FF] mt-1">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
                    <Mail className="h-4 w-4 text-cyan-300" /> Contact Messages ({data.messages.length})
                  </h2>
                </div>
                {data.messages.length === 0 ? (
                  <p className="text-xs text-slate-400">No contact submissions recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.messages.map((m) => (
                      <div key={m.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-white">
                            {m.subject} <span className="text-xs text-cyan-300">({m.purpose})</span>
                          </p>
                          <div className="flex gap-2">
                            {!m.read ? (
                              <button
                                type="button"
                                onClick={() => mutate("contactMessages", "markRead", m.id)}
                                className="rounded border border-emerald-500/40 px-2 py-0.5 text-[11px] text-[#00FF88]"
                              >
                                Mark Read
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => mutate("contactMessages", "delete", m.id)}
                              className="rounded border border-rose-500/40 px-2 py-0.5 text-[11px] text-rose-300"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400">
                          From: {m.name} ({m.email}) · {m.organization || "Individual"}
                        </p>
                        <p className="text-xs text-slate-200">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {section === "coding-profiles" ? (
            <CodingProfilesAdminEditor
              profiles={data.codingProfiles ?? []}
              onSave={(id, payload) => mutate("codingProfiles", "upsert", id, payload)}
              onDelete={(id) => mutate("codingProfiles", "delete", id)}
            />
          ) : null}

          {section === "ai" || section === "settings" ? (
            <SettingsEditor
              settings={data.settings}
              onSave={(s) => mutate("portfolioSettings", "upsert", "primary", s)}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function CodingProfilesAdminEditor({
  profiles,
  onSave,
  onDelete,
}: {
  profiles: CodingProfileEntry[];
  onSave: (id: string, payload: Record<string, unknown>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [newPlatform, setNewPlatform] = useState({
    platform: "",
    username: "",
    profileUrl: "",
  });
  const [syncResult, setSyncResult] = useState("");

  async function refreshAllSync() {
    setSyncResult("Refreshing...");
    const res = await fetch("/api/coding/summary?refresh=1");
    setSyncResult(res.ok ? "Live platform sync completed." : "Sync encountered errors.");
  }

  async function handleAddPlatform(e: React.FormEvent) {
    e.preventDefault();
    if (!newPlatform.platform || !newPlatform.username || !newPlatform.profileUrl) return;
    const id = newPlatform.platform.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await onSave(id, {
      id,
      platform: newPlatform.platform,
      username: newPlatform.username,
      profileUrl: newPlatform.profileUrl,
      logoKey: id,
      category: "competitive-coding",
      statsSource: "manual-verified",
      syncStatus: "synced",
      syncIntervalMinutes: 60,
      lastUpdatedAt: new Date().toISOString(),
      enabled: true,
      visible: true,
      order: profiles.length + 1,
      stats: {},
      badges: [],
      languages: [],
      topics: [],
      ratingHistory: [],
      heatmap: {},
    });
    setNewPlatform({ platform: "", username: "", profileUrl: "" });
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-xl font-bold text-white">
            Coding Profiles &amp; Sync Management ({profiles.length})
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Edit usernames, update verified statistics manually, configure sync intervals, and inspect integration errors.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshAllSync}
          className="rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-4 py-2 text-xs font-semibold text-slate-950"
        >
          Refresh Live Sync
        </button>
      </div>

      {syncResult ? (
        <div className="rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2 text-xs text-cyan-200">
          {syncResult}
        </div>
      ) : null}

      <div className="space-y-4">
        {profiles.map((cp) => (
          <div key={cp.id} className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-heading text-base font-bold text-white">{cp.platform}</p>
                <p className="font-mono-code text-xs text-cyan-300">
                  @{cp.username} · {cp.profileUrl}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSave(cp.id, { ...cp, enabled: !cp.enabled })}
                  className={`rounded-lg border px-2.5 py-1 text-xs ${
                    cp.enabled ? "border-emerald-400/40 text-[#00FF88]" : "border-slate-700 text-slate-400"
                  }`}
                >
                  {cp.enabled ? "Enabled" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => onSave(cp.id, { ...cp, visible: !cp.visible })}
                  className={`rounded-lg border px-2.5 py-1 text-xs ${
                    cp.visible ? "border-cyan-400/40 text-cyan-300" : "border-slate-700 text-slate-400"
                  }`}
                >
                  {cp.visible ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => onSave(cp.id, { ...cp, order: Math.max(1, cp.order - 1) })}
                  className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onSave(cp.id, { ...cp, order: cp.order + 1 })}
                  className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(cp.id)}
                  className="rounded-lg border border-rose-500/40 px-2.5 py-1 text-xs text-rose-300"
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4 text-xs">
              <div>
                <span className="text-slate-400 block">Sync Status</span>
                <span className="font-mono-code text-white">{cp.syncStatus} ({cp.statsSource})</span>
              </div>
              <div>
                <span className="text-slate-400 block">Interval</span>
                <span className="font-mono-code text-white">{cp.syncIntervalMinutes}m</span>
              </div>
              <div>
                <span className="text-slate-400 block">Last Synced</span>
                <span className="font-mono-code text-white">{new Date(cp.lastUpdatedAt).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Manual Solved Count</span>
                <button
                  type="button"
                  onClick={() => {
                    const val = window.prompt(`Enter verified solved count for ${cp.platform}:`, String(cp.stats.totalSolved ?? ""));
                    if (val !== null && !Number.isNaN(Number(val))) {
                      onSave(cp.id, {
                        ...cp,
                        statsSource: "manual-verified",
                        syncStatus: "synced",
                        lastUpdatedAt: new Date().toISOString(),
                        stats: { ...cp.stats, totalSolved: Number(val) },
                      });
                    }
                  }}
                  className="text-cyan-300 underline font-mono-code"
                >
                  {cp.stats.totalSolved ?? "Set manually"}
                </button>
              </div>
            </div>

            {cp.lastError ? (
              <p className="text-[11px] text-amber-300 font-mono-code">Last Error: {cp.lastError}</p>
            ) : null}
          </div>
        ))}
      </div>

      <form onSubmit={handleAddPlatform} className="glass-panel rounded-2xl p-5 space-y-3">
        <h2 className="font-heading text-base font-bold text-white">Add Coding Platform</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Platform (e.g. Codeforces)"
            value={newPlatform.platform}
            onChange={(e) => setNewPlatform({ ...newPlatform, platform: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            required
            placeholder="Username"
            value={newPlatform.username}
            onChange={(e) => setNewPlatform({ ...newPlatform, username: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            required
            type="url"
            placeholder="Profile URL (https://...)"
            value={newPlatform.profileUrl}
            onChange={(e) => setNewPlatform({ ...newPlatform, profileUrl: e.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl border border-cyan-400/40 bg-cyan-400/15 px-4 py-2 text-xs font-semibold text-[#00F5FF]"
        >
          Add Platform
        </button>
      </form>
    </div>
  );
}

function ProfileEditor({
  profile,
  onSave,
}: {
  profile: Profile;
  onSave: (p: Record<string, unknown>) => Promise<void>;
}) {
  const [form, setForm] = useState(profile);
  return (
    <div className="glass-panel rounded-2xl p-6 space-y-4">
      <h1 className="font-heading text-xl font-bold text-white">Profile Management</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Display Name</label>
          <input
            value={form.displayName}
            onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Availability Status</label>
          <input
            value={form.availabilityStatus}
            onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1">Professional Summary</label>
        <textarea
          rows={4}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
      </div>
      <button
        type="button"
        onClick={() => onSave(form as unknown as Record<string, unknown>)}
        className="rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-slate-950"
      >
        Save Profile
      </button>
    </div>
  );
}

function SettingsEditor({
  settings,
  onSave,
}: {
  settings: PortfolioSettings;
  onSave: (s: Record<string, unknown>) => Promise<void>;
}) {
  const [form, setForm] = useState(settings);
  return (
    <div className="glass-panel rounded-2xl p-6 space-y-4">
      <h1 className="font-heading text-xl font-bold text-white">
        AI &amp; Website Settings
      </h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Default Theme</label>
          <select
            value={form.defaultTheme}
            onChange={(e) =>
              setForm({ ...form, defaultTheme: e.target.value as PortfolioSettings["defaultTheme"] })
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="hybrid">Hybrid</option>
            <option value="futuristic">Futuristic AI</option>
            <option value="terminal">Developer Terminal</option>
            <option value="glassmorphism">Glassmorphism</option>
            <option value="recruiter">Recruiter Clean</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">AI Provider</label>
          <select
            value={form.aiProvider}
            onChange={(e) =>
              setForm({ ...form, aiProvider: e.target.value as PortfolioSettings["aiProvider"] })
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="auto">Auto (Fallback Chain)</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic Claude</option>
            <option value="groq">Groq</option>
            <option value="faq">Verified FAQ Only</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input
          type="checkbox"
          checked={form.enableAiAssistant}
          onChange={(e) => setForm({ ...form, enableAiAssistant: e.target.checked })}
        />
        Enable AI Portfolio Assistant
      </label>

      <button
        type="button"
        onClick={() => onSave(form as unknown as Record<string, unknown>)}
        className="rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-slate-950"
      >
        Save Settings
      </button>
    </div>
  );
}
