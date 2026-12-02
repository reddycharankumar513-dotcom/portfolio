import { env } from "./env";
import { getProjects } from "./portfolio-data";

export interface VercelSyncItem {
  id: string;
  name: string;
  framework: string | null;
  productionUrl: string | null;
  status: string;
  lastDeployedAt: string | null;
  githubRepo: string | null;
  alreadyImported: boolean;
}

export async function fetchVercelDeployments(): Promise<{
  configured: boolean;
  projects: VercelSyncItem[];
  warning?: string;
}> {
  const existingProjects = await getProjects(true);
  const existingKeys = new Set(
    existingProjects.map((p) => p.vercelProject).filter(Boolean) as string[]
  );

  if (!env.VERCEL_API_TOKEN) {
    return {
      configured: false,
      projects: existingProjects
        .filter((p) => Boolean(p.vercelProject))
        .map((p) => ({
          id: p.id,
          name: p.vercelProject!,
          framework: null,
          productionUrl: p.liveUrl ?? null,
          status: p.status,
          lastDeployedAt: p.updatedAt,
          githubRepo: p.githubUrl ?? null,
          alreadyImported: true,
        })),
      warning: "VERCEL_API_TOKEN is not configured; using verified deployments from vercel-projects.json.",
    };
  }

  try {
    const url = new URL("https://api.vercel.com/v9/projects");
    url.searchParams.set("limit", "50");
    if (env.VERCEL_TEAM_ID) {
      url.searchParams.set("teamId", env.VERCEL_TEAM_ID);
    }

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${env.VERCEL_API_TOKEN}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        configured: true,
        projects: [],
        warning: `Vercel API returned HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      projects?: Array<{
        id: string;
        name: string;
        framework?: string | null;
        link?: { org?: string; repo?: string };
        targets?: {
          production?: {
            url?: string;
            readyState?: string;
            createdAt?: number;
          };
        };
      }>;
    };

    const items: VercelSyncItem[] = (data.projects ?? []).map((vp) => {
      const prod = vp.targets?.production;
      const repoPath =
        vp.link?.org && vp.link?.repo ? `https://github.com/${vp.link.org}/${vp.link.repo}` : null;
      return {
        id: vp.id,
        name: vp.name,
        framework: vp.framework ?? null,
        productionUrl: prod?.url ? `https://${prod.url}` : null,
        status: prod?.readyState ?? "UNKNOWN",
        lastDeployedAt: prod?.createdAt ? new Date(prod.createdAt).toISOString() : null,
        githubRepo: repoPath,
        alreadyImported: existingKeys.has(vp.name),
      };
    });

    return { configured: true, projects: items };
  } catch {
    return {
      configured: true,
      projects: [],
      warning: "Failed to reach Vercel API.",
    };
  }
}
