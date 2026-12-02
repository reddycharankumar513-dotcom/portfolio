import { env } from "./env";
import { getProjects } from "./portfolio-data";

export interface GitHubRepoSummary {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  topics: string[];
}

export interface GitHubActivitySummary {
  id: string;
  type: string;
  repoName: string;
  createdAt: string;
}

export interface GitHubDashboardData {
  username: string;
  source: "github-api" | "verified-fallback";
  rateLimited: boolean;
  lastSyncedAt: string;
  profile: {
    name: string;
    login: string;
    avatarUrl: string;
    htmlUrl: string;
    bio: string | null;
    publicRepos: number;
    followers: number;
    following: number;
  };
  languages: Array<{ name: string; count: number; percentage: number }>;
  totalStars: number;
  totalForks: number;
  repos: GitHubRepoSummary[];
  recentActivity: GitHubActivitySummary[];
  warning?: string;
}

let cachedData: { expiresAt: number; payload: GitHubDashboardData } | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "charan-ai-portfolio",
  };
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function buildVerifiedFallback(warning?: string): Promise<GitHubDashboardData> {
  const projects = await getProjects(false);
  const reposFromJson: GitHubRepoSummary[] = projects
    .filter((p) => Boolean(p.githubUrl))
    .map((p, i) => {
      const parts = (p.githubUrl ?? "").split("/");
      const repoName = parts[parts.length - 1] || p.slug;
      const primaryLang = p.techStack[0] ?? "TypeScript";
      return {
        id: i + 1,
        name: repoName,
        fullName: `${env.GITHUB_USERNAME}/${repoName}`,
        description: p.tagline,
        htmlUrl: p.githubUrl!,
        homepage: p.liveUrl ?? null,
        language: primaryLang,
        stargazersCount: 0,
        forksCount: 0,
        updatedAt: p.updatedAt,
        topics: p.techStack.slice(0, 4).map((t) => t.toLowerCase()),
      };
    });

  const langCounts = new Map<string, number>();
  for (const r of reposFromJson) {
    if (r.language) {
      langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
    }
  }
  const total = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1;
  const languages = Array.from(langCounts.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  return {
    username: env.GITHUB_USERNAME,
    source: "verified-fallback",
    rateLimited: false,
    lastSyncedAt: new Date().toISOString(),
    profile: {
      name: "Charan Kumar Reddy Kondavaripalli",
      login: env.GITHUB_USERNAME,
      avatarUrl: "/images/profile-studio.png",
      htmlUrl: `https://github.com/${env.GITHUB_USERNAME}`,
      bio: "B.Tech AI & ML Student · AI Engineer & Full-Stack Developer",
      publicRepos: reposFromJson.length,
      followers: 0,
      following: 0,
    },
    languages,
    totalStars: 0,
    totalForks: 0,
    repos: reposFromJson,
    recentActivity: [],
    warning,
  };
}

export async function getGitHubDashboardData(forceRefresh = false): Promise<GitHubDashboardData> {
  if (!forceRefresh && cachedData && cachedData.expiresAt > Date.now()) {
    return cachedData.payload;
  }

  const username = env.GITHUB_USERNAME || "reddycharankumar513-dotcom";
  const headers = buildHeaders();

  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        next: { revalidate: 600 },
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=public`,
        { headers, next: { revalidate: 600 } }
      ),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=12`, {
        headers,
        next: { revalidate: 600 },
      }),
    ]);

    if (userRes.status === 403 || reposRes.status === 403) {
      const fallback = await buildVerifiedFallback(
        "GitHub API rate limit reached; showing verified repository records from portfolio data."
      );
      fallback.rateLimited = true;
      cachedData = { expiresAt: Date.now() + CACHE_TTL_MS, payload: fallback };
      return fallback;
    }

    if (!userRes.ok || !reposRes.ok) {
      const fallback = await buildVerifiedFallback(
        `GitHub API unavailable (HTTP ${userRes.status}/${reposRes.status}); showing verified repository records.`
      );
      cachedData = { expiresAt: Date.now() + 60_000, payload: fallback };
      return fallback;
    }

    const userJson = (await userRes.json()) as {
      name?: string;
      login: string;
      avatar_url: string;
      html_url: string;
      bio: string | null;
      public_repos: number;
      followers: number;
      following: number;
    };

    const reposJson = (await reposRes.json()) as Array<{
      id: number;
      name: string;
      full_name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      updated_at: string;
      private: boolean;
      topics?: string[];
    }>;

    // Never publish private repositories
    const publicRepos = reposJson.filter((r) => !r.private);

    const langCounts = new Map<string, number>();
    let totalStars = 0;
    let totalForks = 0;

    const repos: GitHubRepoSummary[] = publicRepos.map((r) => {
      totalStars += r.stargazers_count || 0;
      totalForks += r.forks_count || 0;
      if (r.language) {
        langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
      }
      return {
        id: r.id,
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        htmlUrl: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stargazersCount: r.stargazers_count || 0,
        forksCount: r.forks_count || 0,
        updatedAt: r.updated_at,
        topics: r.topics ?? [],
      };
    });

    const totalLangRepos = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1;
    const languages = Array.from(langCounts.entries())
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / totalLangRepos) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    let recentActivity: GitHubActivitySummary[] = [];
    if (eventsRes.ok) {
      const eventsJson = (await eventsRes.json()) as Array<{
        id: string;
        type: string;
        repo?: { name: string };
        created_at: string;
      }>;
      recentActivity = eventsJson.slice(0, 10).map((ev) => ({
        id: ev.id,
        type: ev.type.replace(/Event$/, ""),
        repoName: ev.repo?.name ?? username,
        createdAt: ev.created_at,
      }));
    }

    const payload: GitHubDashboardData = {
      username,
      source: "github-api",
      rateLimited: false,
      lastSyncedAt: new Date().toISOString(),
      profile: {
        name: userJson.name || "Charan Kumar Reddy Kondavaripalli",
        login: userJson.login,
        avatarUrl: userJson.avatar_url,
        htmlUrl: userJson.html_url,
        bio: userJson.bio,
        publicRepos: userJson.public_repos,
        followers: userJson.followers,
        following: userJson.following,
      },
      languages,
      totalStars,
      totalForks,
      repos,
      recentActivity,
    };

    cachedData = { expiresAt: Date.now() + CACHE_TTL_MS, payload };
    return payload;
  } catch {
    const fallback = await buildVerifiedFallback(
      "Live GitHub API unreachable; showing verified repository records from portfolio data."
    );
    cachedData = { expiresAt: Date.now() + 60_000, payload: fallback };
    return fallback;
  }
}
