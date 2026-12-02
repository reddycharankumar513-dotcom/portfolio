import Link from "next/link";
import type { Profile, SocialLink } from "@/lib/schemas";

export function Footer({
  profile,
  socialLinks,
}: {
  profile: Profile;
  socialLinks: SocialLink[];
}) {
  const proLinks = socialLinks.filter((s) => s.category === "professional");
  const codingLinks = socialLinks.filter((s) => s.category === "coding");

  return (
    <footer className="border-t border-slate-800/80 bg-[#04040c]/90 px-4 py-12 sm:px-6 no-print">
      <div className="mx-auto max-w-7xl grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/15 border border-cyan-400/40 font-mono-code text-xs font-bold text-[#00F5FF]">
              CK
            </span>
            <span className="font-heading text-base font-bold text-slate-100">
              {profile.fullName}
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            {profile.title} at Aditya University ({profile.location}). Building reliable full-stack
            applications, machine learning pipelines, and generative AI platforms.
          </p>
          <p className="font-mono-code text-xs text-emerald-400">
            ● {profile.availabilityStatus}
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-300">
            Portfolio Routes
          </h3>
          <ul className="grid grid-cols-2 gap-1.5 text-sm text-slate-400">
            <li><Link href="/about" className="hover:text-[#00F5FF]">About</Link></li>
            <li><Link href="/skills" className="hover:text-[#00F5FF]">Skills</Link></li>
            <li><Link href="/projects" className="hover:text-[#00F5FF]">Projects</Link></li>
            <li><Link href="/experience" className="hover:text-[#00F5FF]">Experience</Link></li>
            <li><Link href="/education" className="hover:text-[#00F5FF]">Education</Link></li>
            <li><Link href="/certifications" className="hover:text-[#00F5FF]">Certifications</Link></li>
            <li><Link href="/coding-profiles" className="hover:text-[#00FF88]">Coding Profiles</Link></li>
            <li><Link href="/achievements" className="hover:text-[#00F5FF]">Achievements</Link></li>
            <li><Link href="/github" className="hover:text-[#00F5FF]">GitHub</Link></li>
            <li><Link href="/terminal" className="hover:text-[#00FF88]">Terminal</Link></li>
            <li><Link href="/resume" className="hover:text-[#00F5FF]">Resume</Link></li>
            <li><Link href="/contact" className="hover:text-[#00F5FF]">Contact</Link></li>
            <li><Link href="/admin/login" className="hover:text-purple-300">Admin</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-300">
            Verified Profiles
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-400">
            {proLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#00F5FF] transition-colors"
                >
                  {l.label} ↗
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-[#00F5FF] transition-colors">
                {profile.email}
              </a>
            </li>
          </ul>
          <div className="pt-2 flex flex-wrap gap-2">
            {codingLinks.map((c) => (
              <a
                key={c.id}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1 font-mono-code text-[11px] text-slate-400 hover:border-cyan-400/50 hover:text-[#00F5FF]"
              >
                {c.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          © {new Date().getFullYear()} {profile.fullName}. All verified data sourced from resume &amp; repository records.
        </span>
        <span className="font-mono-code">Next.js · Three.js · Tailwind · Firebase Ready</span>
      </div>
    </footer>
  );
}
