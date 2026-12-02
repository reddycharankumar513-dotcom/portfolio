"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, Download } from "lucide-react";
import type { Profile, SocialLink } from "@/lib/schemas";

export function Footer({
  profile,
  socialLinks,
}: {
  profile: Profile;
  socialLinks: SocialLink[];
}) {
  const [kolkataTime, setKolkataTime] = useState<string>("");

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setKolkataTime(`${formatted} IST`);
      } catch {
        setKolkataTime("IST");
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const proLinks = socialLinks.filter((s) => s.category === "professional");
  const codingLinks = socialLinks.filter((s) => s.category === "coding");

  return (
    <footer className="bg-[#050505] border-t border-white/15 overflow-hidden no-print">
      {/* Oversized Scrolling Editorial Marquee */}
      <div className="border-b border-white/10 py-6 overflow-hidden">
        <div className="flex w-max animate-marquee-slow items-center gap-8 font-heading font-bold uppercase text-4xl sm:text-7xl tracking-tight">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="flex items-center gap-8 shrink-0">
              <span className="text-[#F5F5F0]">CHARAN</span>
              <span className="text-[#00E5FF]">*</span>
              <span className="text-outline-editorial">BUILD. LEARN. CREATE.</span>
              <span className="text-[#00FF88]">*</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10 space-y-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <span className="border border-white/25 bg-[#101014] px-2.5 py-1 font-heading text-xs font-bold text-[#F5F5F0]">
                CKR
              </span>
              <span className="font-heading text-base font-bold text-[#F5F5F0]">
                {profile.fullName}
              </span>
            </div>
            <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
              {profile.title} · Aditya University ({profile.location}).
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href={profile.resumeUrl}
                download
                className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 font-mono-code text-xs text-[#F5F5F0] hover:border-[#00E5FF] hover:text-[#00E5FF]"
              >
                <Download className="h-3.5 w-3.5" /> Resume PDF
              </a>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 font-mono-code text-xs text-zinc-300 hover:border-[#00FF88] hover:text-[#00FF88]"
              >
                <ArrowUp className="h-3.5 w-3.5" /> Back to Top
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-mono-code text-xs uppercase tracking-widest text-zinc-400">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-1.5 font-mono-code text-xs text-zinc-300">
              <li><Link href="/about" className="hover:text-[#00E5FF]">About</Link></li>
              <li><Link href="/projects" className="hover:text-[#00E5FF]">Projects</Link></li>
              <li><Link href="/skills" className="hover:text-[#00E5FF]">Expertise</Link></li>
              <li><Link href="/experience" className="hover:text-[#00E5FF]">Experience</Link></li>
              <li><Link href="/education" className="hover:text-[#00E5FF]">Education</Link></li>
              <li><Link href="/certifications" className="hover:text-[#00E5FF]">Certifications</Link></li>
              <li><Link href="/coding-profiles" className="hover:text-[#00FF88]">Coding</Link></li>
              <li><Link href="/github" className="hover:text-[#00E5FF]">GitHub</Link></li>
              <li><Link href="/terminal" className="hover:text-[#00FF88]">Terminal</Link></li>
              <li><Link href="/resume" className="hover:text-[#00E5FF]">Resume</Link></li>
              <li><Link href="/contact" className="hover:text-[#00E5FF]">Contact</Link></li>
              <li><Link href="/admin/login" className="hover:text-purple-300">Admin</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-mono-code text-xs uppercase tracking-widest text-zinc-400">
              Verified Profiles
            </h3>
            <ul className="space-y-1.5 font-mono-code text-xs text-zinc-300">
              {proLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#00E5FF]"
                  >
                    {l.platform} ↗
                  </a>
                </li>
              ))}
              {codingLinks.map((c) => (
                <li key={c.id}>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#00FF88]"
                  >
                    {c.platform} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-code text-[11px] text-zinc-500">
          <span>
            © {new Date().getFullYear()} {profile.fullName} · Public portfolio (private phone &amp; street address omitted).
          </span>
          <span className="text-[#00FF88]">
            INDIA (ASIA/KOLKATA): {kolkataTime || "IST"}
          </span>
        </div>
      </div>
    </footer>
  );
}
