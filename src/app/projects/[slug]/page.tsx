import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  Info,
  Layers,
  ShieldAlert,
} from "lucide-react";
import { getProjectBySlug, getProjects } from "@/lib/portfolio-data";
import { env } from "@/lib/env";

export async function generateStaticParams() {
  const projects = await getProjects(false);
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.name,
    description: project.description,
    openGraph: {
      title: project.name,
      description: project.description,
      images: project.screenshot ? [project.screenshot] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProjects = await getProjects(false);
  const idx = allProjects.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? allProjects[idx] : await getProjectBySlug(slug);
  if (!project) notFound();
  const prevProject = idx > 0 ? allProjects[idx - 1] : allProjects[allProjects.length - 1];
  const nextProject = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : allProjects[0];

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    applicationCategory: project.category,
    description: project.description,
    url: project.liveUrl ?? `${env.NEXT_PUBLIC_SITE_URL}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: "Charan Kumar Reddy Kondavaripalli",
    },
  };

  return (
    <article className="px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />

      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-mono-code text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Projects
        </Link>

        {/* Header */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-cyan-400/15 border border-cyan-400/35 px-2.5 py-1 font-mono-code text-xs text-cyan-300">
              {project.category}
            </span>
            <span className="rounded-md bg-purple-500/15 border border-purple-400/35 px-2.5 py-1 font-mono-code text-xs text-purple-200">
              Status: {project.status}
            </span>
            <span className="rounded-md bg-slate-900 border border-slate-700 px-2.5 py-1 font-mono-code text-xs text-slate-300">
              Year: {project.year}
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white">
            {project.name}
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">{project.description}</p>

          <div className="flex flex-wrap gap-3 pt-2">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00F5FF] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-slate-950 hover:opacity-95"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open Live Deployment</span>
              </a>
            ) : null}

            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:border-cyan-400/50"
              >
                <Github className="h-4 w-4" />
                <span>View GitHub Repository</span>
              </a>
            ) : null}
          </div>

          {project.status === "Deployment Error" ? (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Vercel deployment metadata lists this project&apos;s latest production status as ERROR, so the live demo link is suppressed while the verified GitHub repository remains accessible.
              </span>
            </div>
          ) : null}
        </div>

        {/* Screenshot if available */}
        {project.screenshot ? (
          <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
            <div className="relative h-72 sm:h-96 w-full bg-slate-950">
              <Image
                src={project.screenshot}
                alt={`${project.name} screenshot`}
                fill
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-contain p-4"
              />
            </div>
          </div>
        ) : null}

        {/* Problem & Solution */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card rounded-2xl p-6 space-y-2.5">
            <h2 className="font-heading text-lg font-bold text-cyan-300">Problem Statement</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{project.problemStatement}</p>
          </div>
          <div className="glass-card rounded-2xl p-6 space-y-2.5">
            <h2 className="font-heading text-lg font-bold text-[#00FF88]">Proposed Solution</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{project.proposedSolution}</p>
          </div>
        </div>

        {/* Features & Tech Stack */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyan-300" /> Key Verified Features
            </h2>
            <ul className="space-y-2 text-sm text-slate-300">
              {project.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00FF88] shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="h-4 w-4 text-purple-300" /> Technology Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono-code text-xs text-cyan-200"
                >
                  {tech}
                </span>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-cyan-400" /> Architecture &amp; Workflow Summary
              </p>
              <p>{project.architectureNote}</p>
            </div>
          </div>
        </div>

        {/* Challenges & Results */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-panel rounded-2xl p-6 space-y-2.5">
            <h2 className="font-heading text-base font-bold text-white">Engineering Focus</h2>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {project.challenges.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="glass-panel rounded-2xl p-6 space-y-2.5">
            <h2 className="font-heading text-base font-bold text-white">Verified Outcomes</h2>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {project.results.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Next / Previous Case Study Navigation */}
        <div className="grid gap-4 sm:grid-cols-2 pt-4 border-t border-white/10">
          {prevProject && prevProject.slug !== project.slug ? (
            <Link
              href={`/projects/${prevProject.slug}`}
              className="border border-white/15 bg-[#101014] p-5 hover:border-[#00E5FF] transition-colors"
            >
              <span className="font-mono-code text-[10px] uppercase text-zinc-400 flex items-center gap-1.5">
                <ArrowLeft className="h-3 w-3" /> Previous Case Study
              </span>
              <p className="font-heading text-lg font-bold text-[#F5F5F0] mt-1">
                {prevProject.name}
              </p>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && nextProject.slug !== project.slug ? (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="border border-white/15 bg-[#101014] p-5 text-right hover:border-[#00E5FF] transition-colors"
            >
              <span className="font-mono-code text-[10px] uppercase text-[#00E5FF] inline-flex items-center gap-1.5">
                Next Case Study <ArrowRight className="h-3 w-3" />
              </span>
              <p className="font-heading text-lg font-bold text-[#F5F5F0] mt-1">
                {nextProject.name}
              </p>
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
