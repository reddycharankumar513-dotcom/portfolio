"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, ExternalLink, Maximize2, Search, ShieldCheck, Trophy, X } from "lucide-react";
import { Tilt3D } from "@/components/common/Tilt3D";
import type { Achievement, Certification } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function RecognitionExhibitionSection({
  certifications,
  achievements,
}: {
  certifications: Certification[];
  achievements: Achievement[];
}) {
  const [selectedOrg, setSelectedOrg] = useState("All");
  const [search, setSearch] = useState("");
  const [activeCert, setActiveCert] = useState<Certification | null>(null);
  const [activePhoto, setActivePhoto] = useState<{ src: string; title: string } | null>(null);

  const organizations = useMemo(
    () => ["All", ...Array.from(new Set(certifications.map((c) => c.organization)))],
    [certifications]
  );

  const filteredCerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certifications.filter((c) => {
      if (selectedOrg !== "All" && c.organization !== selectedOrg) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.organization.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [certifications, selectedOrg, search]);

  const featuredAward = achievements.find((a) => Boolean(a.image)) ?? achievements[0];
  const otherAchievements = achievements.filter((a) => a.id !== featuredAward?.id);
  const visualBadges = certifications.filter((c) => Boolean(c.badgeImage));

  return (
    <section
      id="certifications"
      data-chapter="certifications"
      className="bg-[#050505] overflow-hidden"
    >
      {/* Top Editorial Paper Recognition Band (TVS Credit E.P.I.C Season 8 Top 9 + Achievements) */}
      <div className="paper-band paper-cut-top px-4 pt-20 pb-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/15 pb-6">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-widest text-zinc-600">
                07 — NATIONAL RECOGNITION &amp; CREDENTIALS
              </p>
              <h2 className="font-heading text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#050505] mt-1">
                PROOF OF LEARNING.{" "}
                <span className="font-serif-editorial italic font-normal lowercase">
                  evidence of progress.
                </span>
              </h2>
            </div>
            <div className="flex gap-3 font-mono-code text-xs">
              <Link href="/certifications" className="border border-black/25 px-3.5 py-2 hover:bg-black hover:text-white transition-colors">
                Full Gallery ({certifications.length})
              </Link>
              <Link href="/achievements" className="bg-[#050505] text-[#F5F5F0] px-3.5 py-2 hover:bg-[#00E5FF] hover:text-[#050505] transition-colors">
                Achievements →
              </Link>
            </div>
          </div>

          {featuredAward ? (
            <div data-animate-3d className="grid gap-8 lg:grid-cols-12 items-center stage-3d">
              {featuredAward.image ? (
                <Tilt3D maxTilt={8} scaleOnHover={1.02} className="lg:col-span-5">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhoto({ src: featuredAward.image!, title: featuredAward.title })
                    }
                    className="relative aspect-[4/3] w-full overflow-hidden border-2 border-[#050505] bg-black shadow-[6px_6px_0px_#050505] group block"
                    aria-label={`Enlarge ${featuredAward.title}`}
                  >
                    <Image
                      src={featuredAward.image}
                      alt={featuredAward.title}
                      fill
                      loading="eager"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-[#00FF88] px-2.5 py-1 font-mono-code text-[10px] font-bold uppercase text-[#050505]">
                      TOP 9 ACROSS INDIA
                    </span>
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#050505]/90 px-2.5 py-1 font-mono-code text-[10px] text-[#00E5FF]">
                      <Maximize2 className="h-3 w-3" /> ENLARGE PHOTO
                    </span>
                  </button>
                </Tilt3D>
              ) : null}

              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-1.5 bg-[#050505] text-[#00FF88] px-3 py-1 font-mono-code text-xs uppercase">
                  <Trophy className="h-3.5 w-3.5" /> {featuredAward.category} · {featuredAward.date}
                </span>

                <h3 className="font-heading text-2xl sm:text-4xl font-bold tracking-tight text-[#050505]">
                  {featuredAward.title}
                </h3>

                <p className="font-mono-code text-xs uppercase tracking-wider text-zinc-600">
                  {featuredAward.organization}
                </p>

                <p className="text-sm sm:text-base text-zinc-800 leading-relaxed">
                  {featuredAward.description}
                </p>

                <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-black/15">
                  {otherAchievements.map((ach) => (
                    <div key={ach.id} className="card-3d-paper border border-black/15 bg-white/75 p-3.5">
                      <p className="font-mono-code text-[10px] uppercase text-zinc-500">
                        {ach.category} · {ach.date}
                      </p>
                      <p className="font-heading text-sm font-bold text-[#050505] mt-0.5">
                        {ach.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Dark Badge Exhibition & Credential Wall */}
      <div className="bg-[#050505] px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-8">
          {/* Horizontal Badge Marquee Strip */}
          <div className="border-y border-white/10 py-4 overflow-hidden">
            <div className="flex w-max animate-marquee-slow gap-4">
              {[...visualBadges, ...visualBadges].map((b, i) => (
                <button
                  key={`${b.id}-${i}`}
                  type="button"
                  onClick={() => setActiveCert(b)}
                  className="flex items-center gap-3 border border-white/10 bg-[#101014] px-3 py-2 hover:border-[#00E5FF] transition-colors shrink-0"
                >
                  {b.badgeImage ? (
                    <div className="relative h-9 w-9 bg-white p-0.5 shrink-0">
                      <Image src={b.badgeImage} alt={b.title} fill sizes="36px" className="object-contain" />
                    </div>
                  ) : null}
                  <div className="text-left">
                    <p className="font-heading text-xs font-bold text-[#F5F5F0] max-w-[180px] truncate">
                      {b.title}
                    </p>
                    <p className="font-mono-code text-[10px] text-[#00E5FF]">{b.organization}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Search & Organization Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {organizations.map((org) => (
                <button
                  key={org}
                  type="button"
                  onClick={() => setSelectedOrg(org)}
                  className={cn(
                    "px-3 py-1.5 font-mono-code text-xs border transition-colors",
                    selectedOrg === org
                      ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                      : "border-white/10 bg-[#101014] text-zinc-400 hover:text-white"
                  )}
                >
                  {org}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search credentials or skills..."
                aria-label="Search certifications"
                className="w-full border border-white/15 bg-[#101014] pl-9 pr-3 py-2 font-mono-code text-xs text-[#F5F5F0] placeholder:text-zinc-500 focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
          </div>

          {/* Editorial 3D Credential Wall */}
          <div data-animate-3d className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 stage-3d">
            {filteredCerts.slice(0, 12).map((cert) => (
              <div
                key={cert.id}
                className="card-3d border border-white/15 bg-[#101014] p-5 flex flex-col justify-between gap-4 hover:border-[#00E5FF]/60 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    {cert.badgeImage ? (
                      <button
                        type="button"
                        onClick={() => setActiveCert(cert)}
                        aria-label={`Preview ${cert.title}`}
                        className="relative h-16 w-16 bg-white p-1 border border-white/20 shrink-0"
                      >
                        <Image
                          src={cert.badgeImage}
                          alt={cert.title}
                          fill
                          sizes="64px"
                          className="object-contain p-0.5"
                        />
                      </button>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center border border-white/15 bg-[#050505] text-[#00E5FF]">
                        <Award className="h-5 w-5" />
                      </div>
                    )}

                    <span className="border border-white/15 bg-[#050505] px-2 py-0.5 font-mono-code text-[10px] text-zinc-300">
                      {cert.credentialType}
                    </span>
                  </div>

                  <div>
                    <p className="font-mono-code text-[10px] uppercase tracking-wider text-[#00E5FF]">
                      {cert.organization}
                    </p>
                    <h3 className="font-heading text-sm font-bold text-[#F5F5F0] mt-0.5">
                      {cert.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10 font-mono-code text-[11px]">
                  {cert.badgeImage ? (
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      className="text-zinc-300 hover:text-[#00E5FF] inline-flex items-center gap-1"
                    >
                      <Maximize2 className="h-3 w-3" /> Preview
                    </button>
                  ) : (
                    <span className="text-zinc-500 inline-flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-[#00FF88]" /> Resume Verified
                    </span>
                  )}

                  {cert.verificationUrl ? (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#00FF88] hover:underline inline-flex items-center gap-1"
                    >
                      Verify <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {filteredCerts.length > 12 ? (
            <div className="flex justify-center pt-2">
              <Link
                href="/certifications"
                className="border border-[#00E5FF]/50 px-6 py-2.5 font-mono-code text-xs uppercase tracking-wider text-[#00E5FF] hover:bg-[#00E5FF] hover:text-[#050505] transition-colors"
              >
                Explore All {certifications.length} Credentials →
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* Badge Lightbox */}
      {activeCert && activeCert.badgeImage ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setActiveCert(null)}
        >
          <div
            className="border border-white/20 bg-[#101014] max-w-lg w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-code text-xs text-[#00E5FF]">{activeCert.organization}</p>
                <h3 className="font-heading text-lg font-bold text-[#F5F5F0]">{activeCert.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close badge preview"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-72 w-full bg-white p-4">
              <Image
                src={activeCert.badgeImage}
                alt={activeCert.title}
                fill
                sizes="500px"
                className="object-contain p-4"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Achievement Photo Lightbox */}
      {activePhoto ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="border border-white/20 bg-[#101014] max-w-3xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-heading text-base font-bold text-[#F5F5F0]">{activePhoto.title}</p>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close photo"
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-[65vh] w-full bg-black">
              <Image src={activePhoto.src} alt={activePhoto.title} fill className="object-contain" />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
