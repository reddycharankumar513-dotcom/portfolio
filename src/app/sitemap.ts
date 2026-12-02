import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/portfolio-data";
import { env } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const projects = await getProjects(false);

  const staticRoutes = [
    "",
    "/about",
    "/skills",
    "/projects",
    "/experience",
    "/education",
    "/certifications",
    "/coding-profiles",
    "/achievements",
    "/github",
    "/terminal",
    "/resume",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${baseUrl}/projects/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
