"use client";

import React, { useState } from "react";
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import { ProfileFrame } from "@/components/common/ProfileFrame";
import type { Profile, SocialLink } from "@/lib/schemas";

const PURPOSES = [
  "Job opportunity",
  "Internship opportunity",
  "Project collaboration",
  "Freelance opportunity",
  "Technical discussion",
  "General inquiry",
] as const;

export function ContactSection({
  profile,
  socialLinks,
}: {
  profile: Profile;
  socialLinks: SocialLink[];
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    purpose: "Internship opportunity",
    subject: "",
    message: "",
    website: "", // Honeypot
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !json.ok) {
        setStatus("error");
        setFeedback(json.error ?? "Failed to send message. Please check your inputs.");
        return;
      }
      setStatus("success");
      setFeedback(json.message ?? "Message delivered successfully!");
      setForm({
        name: "",
        email: "",
        organization: "",
        purpose: "Internship opportunity",
        subject: "",
        message: "",
        website: "",
      });
    } catch {
      setStatus("error");
      setFeedback("Network error while sending message.");
    }
  }

  return (
    <section id="contact" data-section="contact" className="px-4 py-20 sm:px-6 bg-[#070818]/60">
      <div className="mx-auto max-w-6xl space-y-10">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
            08 // Direct Communication
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
            Get In Touch
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Open to software engineering internships, AI/ML collaborations, and full-stack opportunities.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Verified Contact Card */}
          <div className="glass-panel rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <ProfileFrame src={profile.profileImage} alt={profile.fullName} size="sm" />
                <div>
                  <h3 className="font-heading text-lg font-bold text-white">
                    {profile.displayName}
                  </h3>
                  <p className="text-xs text-cyan-300">{profile.availabilityStatus}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-300">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 hover:border-cyan-400/50 transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#00F5FF]" />
                  <span className="truncate">{profile.email}</span>
                </a>

                <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                  <MapPin className="h-4 w-4 text-purple-300" />
                  <span>{profile.location}</span>
                </div>

                <a
                  href={`https://github.com/${profile.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 hover:border-cyan-400/50 transition-colors"
                >
                  <Github className="h-4 w-4 text-[#00FF88]" />
                  <span>github.com/{profile.githubUsername}</span>
                </a>

                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 hover:border-cyan-400/50 transition-colors"
                >
                  <Linkedin className="h-4 w-4 text-sky-400" />
                  <span>LinkedIn Profile ↗</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-800">
              {socialLinks
                .filter((s) => s.category === "coding")
                .map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 font-mono-code text-xs text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                  >
                    {s.platform}
                  </a>
                ))}
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="glass-card rounded-2xl p-6 sm:p-8 lg:col-span-7 space-y-4"
          >
            {/* Hidden honeypot against automated spam */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs text-slate-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="recruiter@company.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-org" className="block text-xs text-slate-300 mb-1.5">
                  Organization / Company
                </label>
                <input
                  id="contact-org"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-purpose" className="block text-xs text-slate-300 mb-1.5">
                  Contact Purpose *
                </label>
                <select
                  id="contact-purpose"
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {PURPOSES.map((p) => (
                    <option key={p} value={p} className="bg-slate-950">
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs text-slate-300 mb-1.5">
                Subject *
              </label>
              <input
                id="contact-subject"
                required
                minLength={3}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="AI/ML Internship Opportunity"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs text-slate-300 mb-1.5">
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                minLength={10}
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share details about the role, project, or collaboration..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {feedback ? (
              <div
                role="status"
                className={`rounded-xl px-4 py-3 text-xs flex items-center gap-2 ${
                  status === "success"
                    ? "border border-emerald-500/40 bg-emerald-500/10 text-[#00FF88]"
                    : "border border-rose-500/40 bg-rose-500/10 text-rose-300"
                }`}
              >
                {status === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                <span>{feedback}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-6 py-3 text-sm font-semibold text-slate-950 hover:opacity-95 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{status === "submitting" ? "Sending..." : "Send Message"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
