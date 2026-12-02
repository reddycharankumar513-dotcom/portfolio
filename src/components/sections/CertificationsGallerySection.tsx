"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, ExternalLink, Maximize2, Search, ShieldCheck, X } from "lucide-react";
import type { Certification } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function CertificationsGallerySection({
  certifications,
  previewLimit,
}: {
  certifications: Certification[];
  previewLimit?: number;
}) {
  const [selectedOrg, setSelectedOrg] = useState("All");
  const [onlyBadges, setOnlyBadges] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"order" | "recent" | "title">("order");
  const [activeCert, setActiveCert] = useState<Certification | null>(null);

  const organizations = useMemo(
    () => ["All", ...Array.from(new Set(certifications.map((c) => c.organization)))],
    [certifications]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = certifications.filter((c) => {
      if (selectedOrg !== "All" && c.organization !== selectedOrg) return false;
      if (onlyBadges && !c.badgeImage) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.organization.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
      );
    });

    if (sortBy === "recent") {
      list = [...list].sort((a, b) => Number(b.recent) - Number(a.recent) || a.order - b.order);
    } else if (sortBy === "title") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }

    if (previewLimit && !q && selectedOrg === "All" && !onlyBadges) {
      return list.slice(0, previewLimit);
    }
    return list;
  }, [certifications, selectedOrg, onlyBadges, search, sortBy, previewLimit]);

  const badgeCount = certifications.filter((c) => Boolean(c.badgeImage)).length;

  return (
    <section id="certifications" data-section="certifications" className="px-4 py-20 sm:px-6 bg-[#070818]/60">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-widest text-[#00F5FF]">
              06 // Digital Badges &amp; Credentials
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Certifications &amp; Badges ({certifications.length})
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Includes {badgeCount} original digital badge images organized by issuing organization alongside resume-verified certifications.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search badges or orgs..."
                aria-label="Search certifications"
                className="glass-panel rounded-xl pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyBadges((v) => !v)}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-medium border transition-colors",
                onlyBadges
                  ? "border-emerald-400/50 bg-emerald-500/15 text-[#00FF88]"
                  : "glass-panel text-slate-300"
              )}
            >
              Digital Badges Only ({badgeCount})
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "order" | "recent" | "title")}
              aria-label="Sort certifications"
              className="glass-panel rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              <option value="order" className="bg-slate-900">Default Order</option>
              <option value="recent" className="bg-slate-900">Recently Highlighted</option>
              <option value="title" className="bg-slate-900">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Organization filters */}
        <div className="flex flex-wrap gap-2">
          {organizations.map((org) => (
            <button
              key={org}
              type="button"
              onClick={() => setSelectedOrg(org)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-medium transition-all",
                selectedOrg === org
                  ? "bg-cyan-400/20 text-[#00F5FF] border border-cyan-400/40"
                  : "glass-panel text-slate-300 hover:text-white"
              )}
            >
              {org}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((cert) => (
            <div
              key={cert.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  {cert.badgeImage ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCert(cert);
                        fetch("/api/analytics", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ type: "certificate_view", target: cert.id }),
                        }).catch(() => {});
                      }}
                      className="group relative h-20 w-20 rounded-xl bg-white/95 p-1.5 border border-slate-700/50 shadow-inner overflow-hidden shrink-0"
                      aria-label={`Preview ${cert.title} badge`}
                    >
                      <Image
                        src={cert.badgeImage}
                        alt={cert.title}
                        fill
                        sizes="80px"
                        className="object-contain p-1 group-hover:scale-105 transition-transform"
                      />
                    </button>
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-500/15 border border-purple-400/30 text-purple-300 shrink-0">
                      <Award className="h-6 w-6" />
                    </div>
                  )}

                  <div className="flex flex-col items-end gap-1">
                    <span className="rounded-md bg-slate-900 border border-slate-800 px-2 py-0.5 font-mono-code text-[10px] text-cyan-300">
                      {cert.credentialType}
                    </span>
                    {cert.recent ? (
                      <span className="rounded-md bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 font-mono-code text-[10px] text-[#00FF88]">
                        Recent
                      </span>
                    ) : null}
                  </div>
                </div>

                <div>
                  <p className="font-mono-code text-[11px] uppercase tracking-wider text-purple-300">
                    {cert.organization}
                  </p>
                  <h3 className="font-heading text-sm sm:text-base font-bold text-white mt-0.5 leading-snug">
                    {cert.title}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-1">
                  {cert.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-slate-900/80 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
                {cert.badgeImage ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCert(cert);
                      fetch("/api/analytics", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ type: "certificate_view", target: cert.id }),
                      }).catch(() => {});
                    }}
                    className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-white"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Fullscreen Preview</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Resume Verified
                  </span>
                )}

                {cert.verificationUrl ? (
                  <a
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#00FF88] hover:underline"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {previewLimit && certifications.length > previewLimit ? (
          <div className="flex justify-center pt-4">
            <Link
              href="/certifications"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-6 py-3 text-sm font-semibold text-[#00F5FF] hover:bg-cyan-400/20"
            >
              <span>View Full Certifications &amp; Badges Gallery ({certifications.length})</span>
            </Link>
          </div>
        ) : null}
      </div>

      {/* Lightbox Modal */}
      {activeCert && activeCert.badgeImage ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setActiveCert(null)}
        >
          <div
            className="glass-panel max-w-lg w-full rounded-2xl p-6 space-y-4 border border-cyan-400/35"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-code text-xs text-purple-300">{activeCert.organization}</p>
                <h3 className="font-heading text-lg font-bold text-white">{activeCert.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close badge preview"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-72 w-full rounded-xl bg-white p-4">
              <Image
                src={activeCert.badgeImage}
                alt={activeCert.title}
                fill
                sizes="500px"
                className="object-contain p-4"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeCert.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-cyan-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
