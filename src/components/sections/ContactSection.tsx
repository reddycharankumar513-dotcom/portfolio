"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Download, Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import type { Profile, SocialLink } from "@/lib/schemas";

const OPPORTUNITY_TYPES = [
  "Software engineering internship",
  "AI/ML internship",
  "Full-time opportunities",
  "Project collaboration",
  "Freelance work",
  "Technical discussion",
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
    purpose: "Software engineering internship",
    subject: "",
    message: "",
    website: "", // Honeypot anti-spam
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const filledCount = useMemo(() => {
    let count = 0;
    if (form.name.trim().length >= 2) count += 1;
    if (form.email.trim().includes("@")) count += 1;
    if (form.organization.trim().length > 0) count += 1;
    if (form.purpose.trim().length > 0) count += 1;
    if (form.subject.trim().length >= 3) count += 1;
    if (form.message.trim().length >= 10) count += 1;
    return count;
  }, [form]);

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
        purpose: "Software engineering internship",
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
    <section
      id="contact"
      data-chapter="contact"
      className="bg-[#050505] border-t border-white/10 px-4 py-20 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00E5FF]">
              10 — CONTACT
            </p>
            <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-[#F5F5F0] mt-1">
              LET&apos;S BUILD SOMETHING INTELLIGENT.
            </h2>
            <p className="font-serif-editorial italic text-xl text-zinc-300 mt-2">
              Great software starts with a conversation.
            </p>
          </div>

          <div className="dot-matrix-counter border border-white/15 bg-[#101014] px-4 py-2 font-mono-code text-xs">
            <span className="text-[#00FF88] font-bold">
              {String(filledCount).padStart(2, "0")}/06
            </span>{" "}
            <span className="text-zinc-400">BRIEF FILLED</span>
          </div>
        </div>

        <div data-animate-3d className="grid gap-8 lg:grid-cols-12 stage-3d">
          {/* Verified Direct Channels */}
          <div className="card-3d lg:col-span-5 border border-white/15 bg-[#101014] p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <p className="font-mono-code text-[11px] uppercase tracking-widest text-[#00FF88]">
                  ● {profile.availabilityStatus}
                </p>
                <h3 className="font-heading text-2xl font-bold text-[#F5F5F0] mt-2">
                  {profile.fullName}
                </h3>
                <p className="text-xs text-zinc-400 mt-1">{profile.title}</p>
              </div>

              <div className="space-y-2.5 font-mono-code text-xs">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center justify-between border border-white/10 bg-[#050505] px-4 py-3 text-zinc-200 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Mail className="h-4 w-4 text-[#00E5FF] shrink-0" />
                    <span className="truncate">{profile.email}</span>
                  </span>
                  <span>↗</span>
                </a>

                <div className="flex items-center gap-2.5 border border-white/10 bg-[#050505] px-4 py-3 text-zinc-300">
                  <MapPin className="h-4 w-4 text-purple-300 shrink-0" />
                  <span>{profile.location}</span>
                </div>

                <a
                  href={`https://github.com/${profile.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border border-white/10 bg-[#050505] px-4 py-3 text-zinc-200 hover:border-[#00FF88] hover:text-[#00FF88] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Github className="h-4 w-4 text-[#00FF88]" />
                    <span>github.com/{profile.githubUsername}</span>
                  </span>
                  <span>↗</span>
                </a>

                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border border-white/10 bg-[#050505] px-4 py-3 text-zinc-200 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Linkedin className="h-4 w-4 text-sky-400" />
                    <span>LinkedIn Profile</span>
                  </span>
                  <span>↗</span>
                </a>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <a
                href={profile.resumeUrl}
                download
                onClick={() => {
                  fetch("/api/analytics", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type: "resume_download", target: "contact" }),
                  }).catch(() => {});
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#F5F5F0] py-3 font-mono-code text-xs font-semibold uppercase tracking-wider text-[#050505] hover:bg-[#00E5FF] transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume PDF</span>
              </a>

              <div className="flex flex-wrap gap-2">
                {socialLinks
                  .filter((s) => s.category === "coding")
                  .map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-white/10 bg-[#050505] px-2.5 py-1 font-mono-code text-[11px] text-zinc-400 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                    >
                      {s.platform}
                    </a>
                  ))}
              </div>
            </div>
          </div>

          {/* 6-Line Numbered Interactive Brief */}
          <form
            onSubmit={handleSubmit}
            className="card-3d lg:col-span-7 border border-white/15 bg-[#101014] p-6 sm:p-8 space-y-5"
          >
            {/* Hidden honeypot against spam */}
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

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block font-mono-code text-xs text-zinc-300 mb-2">
                  <span className="text-[#00E5FF] mr-1.5">01</span> — Name *
                </label>
                <input
                  id="contact-name"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-[#F5F5F0] placeholder:text-zinc-600 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block font-mono-code text-xs text-zinc-300 mb-2">
                  <span className="text-[#00E5FF] mr-1.5">02</span> — Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@organization.com"
                  className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-[#F5F5F0] placeholder:text-zinc-600 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-org" className="block font-mono-code text-xs text-zinc-300 mb-2">
                  <span className="text-[#00E5FF] mr-1.5">03</span> — Organization
                </label>
                <input
                  id="contact-org"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="Company, University, or Team"
                  className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-[#F5F5F0] placeholder:text-zinc-600 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-purpose" className="block font-mono-code text-xs text-zinc-300 mb-2">
                  <span className="text-[#00E5FF] mr-1.5">04</span> — Opportunity Type *
                </label>
                <select
                  id="contact-purpose"
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-[#F5F5F0] focus:border-[#00E5FF] focus:outline-none"
                >
                  {OPPORTUNITY_TYPES.map((p) => (
                    <option key={p} value={p} className="bg-[#050505]">
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block font-mono-code text-xs text-zinc-300 mb-2">
                <span className="text-[#00E5FF] mr-1.5">05</span> — Subject *
              </label>
              <input
                id="contact-subject"
                required
                minLength={3}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Software Engineering / AI-ML Internship"
                className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-[#F5F5F0] placeholder:text-zinc-600 focus:border-[#00E5FF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block font-mono-code text-xs text-zinc-300 mb-2">
                <span className="text-[#00E5FF] mr-1.5">06</span> — Message *
              </label>
              <textarea
                id="contact-message"
                required
                minLength={10}
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share details about the opportunity, engineering challenge, or collaboration..."
                className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-[#F5F5F0] placeholder:text-zinc-600 focus:border-[#00E5FF] focus:outline-none"
              />
            </div>

            {feedback ? (
              <div
                role="status"
                className={`border px-4 py-3 text-xs flex items-center gap-2 ${
                  status === "success"
                    ? "border-[#00FF88]/50 bg-[#00FF88]/10 text-[#00FF88]"
                    : "border-rose-500/50 bg-rose-500/10 text-rose-300"
                }`}
              >
                {status === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                <span>{feedback}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#00E5FF] px-6 py-3.5 font-mono-code text-xs font-bold uppercase tracking-wider text-[#050505] hover:bg-[#F5F5F0] transition-colors disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{status === "submitting" ? "Dispatching Brief..." : "Send Inquiry"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
