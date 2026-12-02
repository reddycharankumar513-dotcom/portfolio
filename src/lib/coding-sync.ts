import { getGitHubDashboardData, type GitHubRepoSummary } from "./github";
import { getCertifications, getCodingProfileEntries, getProjects } from "./portfolio-data";
import type { CodingProfileEntry } from "./schemas";

interface CacheBucket<T> {
  expiresAt: number;
  data: T;
}

const syncCache = new Map<string, CacheBucket<CodingProfileEntry>>();

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 7000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(id);
  }
}

export async function syncLeetCodeProfile(
  base: CodingProfileEntry,
  forceRefresh = false
): Promise<CodingProfileEntry> {
  if (!base.enabled) return base;
  if (base.statsSource === "manual-verified" && !forceRefresh) return base;

  const cached = syncCache.get("leetcode");
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const query = `
      query getUserFullProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile { ranking }
          badges { displayName }
          languageProblemCount { languageName problemsSolved }
          tagProblemCounts {
            advanced { tagName problemsSolved }
            intermediate { tagName problemsSolved }
            fundamental { tagName problemsSolved }
          }
          userCalendar {
            streak
            totalActiveDays
            submissionCalendar
          }
          submitStatsGlobal {
            acSubmissionNum { difficulty count submissions }
            totalSubmissionNum { difficulty count submissions }
          }
        }
        userContestRanking(username: $username) {
          attendedContestsCount
          rating
          globalRanking
        }
        userContestRankingHistory(username: $username) {
          attended
          rating
          contest { title startTime }
        }
      }
    `;

    const res = await fetchWithTimeout("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
      },
      body: JSON.stringify({ query, variables: { username: base.username } }),
    });

    if (!res.ok) {
      throw new Error(`LeetCode GraphQL HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      data?: {
        matchedUser?: {
          profile?: { ranking?: number };
          badges?: Array<{ displayName: string }>;
          languageProblemCount?: Array<{ languageName: string; problemsSolved: number }>;
          tagProblemCounts?: {
            advanced?: Array<{ tagName: string; problemsSolved: number }>;
            intermediate?: Array<{ tagName: string; problemsSolved: number }>;
            fundamental?: Array<{ tagName: string; problemsSolved: number }>;
          };
          userCalendar?: {
            streak?: number;
            totalActiveDays?: number;
            submissionCalendar?: string;
          };
          submitStatsGlobal?: {
            acSubmissionNum?: Array<{ difficulty: string; count: number; submissions: number }>;
            totalSubmissionNum?: Array<{ difficulty: string; count: number; submissions: number }>;
          };
        };
        userContestRanking?: {
          attendedContestsCount?: number;
          rating?: number;
        } | null;
        userContestRankingHistory?: Array<{
          attended: boolean;
          rating: number;
          contest?: { title: string; startTime: number };
        }> | null;
      };
    };

    const user = json.data?.matchedUser;
    if (!user) {
      throw new Error("LeetCode user not found or unavailable.");
    }

    const ac = user.submitStatsGlobal?.acSubmissionNum ?? [];
    const tot = user.submitStatsGlobal?.totalSubmissionNum ?? [];
    const findCount = (arr: typeof ac, diff: string) =>
      arr.find((x) => x.difficulty === diff)?.count ?? null;
    const allAcSub = ac.find((x) => x.difficulty === "All")?.submissions ?? 0;
    const allTotSub = tot.find((x) => x.difficulty === "All")?.submissions ?? 0;
    const acceptanceRate =
      allTotSub > 0 ? Number(((allAcSub / allTotSub) * 100).toFixed(1)) : null;

    let heatmap: Record<string, number> = {};
    let maxStreak: number | null = null;
    if (user.userCalendar?.submissionCalendar) {
      try {
        const rawCal = JSON.parse(user.userCalendar.submissionCalendar) as Record<string, number>;
        const sortedDays: number[] = [];
        for (const [epochSec, count] of Object.entries(rawCal)) {
          const dayIso = new Date(Number(epochSec) * 1000).toISOString().slice(0, 10);
          heatmap[dayIso] = count;
          if (count > 0) sortedDays.push(Math.floor(Number(epochSec) / 86400));
        }
        sortedDays.sort((a, b) => a - b);
        let run = 0;
        let best = 0;
        for (let i = 0; i < sortedDays.length; i++) {
          if (i === 0 || sortedDays[i] === sortedDays[i - 1] + 1) run += 1;
          else run = 1;
          if (run > best) best = run;
        }
        maxStreak = best;
      } catch {
        heatmap = {};
      }
    }

    const topicMap = new Map<string, number>();
    const tagGroups = [
      ...(user.tagProblemCounts?.fundamental ?? []),
      ...(user.tagProblemCounts?.intermediate ?? []),
      ...(user.tagProblemCounts?.advanced ?? []),
    ];
    for (const t of tagGroups) {
      topicMap.set(t.tagName, Math.max(topicMap.get(t.tagName) ?? 0, t.problemsSolved));
    }

    const ratingHistory = (json.data?.userContestRankingHistory ?? [])
      .filter((h) => h.attended)
      .slice(-12)
      .map((h) => ({
        label: h.contest?.title ?? "Contest",
        rating: Math.round(h.rating),
      }));

    const result: CodingProfileEntry = {
      ...base,
      statsSource: "live-api",
      syncStatus: "synced",
      lastUpdatedAt: new Date().toISOString(),
      lastError: null,
      stats: {
        ...base.stats,
        totalSolved: findCount(ac, "All"),
        easySolved: findCount(ac, "Easy"),
        mediumSolved: findCount(ac, "Medium"),
        hardSolved: findCount(ac, "Hard"),
        acceptanceRate,
        globalRanking: user.profile?.ranking ?? null,
        contestRating: json.data?.userContestRanking?.rating
          ? Math.round(json.data.userContestRanking.rating)
          : null,
        contestsParticipated: json.data?.userContestRanking?.attendedContestsCount ?? null,
        activeDays: user.userCalendar?.totalActiveDays ?? null,
        currentStreak: user.userCalendar?.streak ?? null,
        maxStreak,
        totalBadges: user.badges?.length ?? 0,
      },
      badges: (user.badges ?? []).map((b) => ({ name: b.displayName })),
      languages: (user.languageProblemCount ?? [])
        .map((l) => ({ name: l.languageName, count: l.problemsSolved }))
        .sort((a, b) => b.count - a.count),
      topics: Array.from(topicMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 12),
      ratingHistory,
      heatmap,
    };

    syncCache.set("leetcode", {
      expiresAt: Date.now() + base.syncIntervalMinutes * 60_000,
      data: result,
    });
    return result;
  } catch (err) {
    const fallback: CodingProfileEntry = {
      ...base,
      syncStatus: base.statsSource === "manual-verified" ? "partial" : "unavailable",
      lastError: err instanceof Error ? err.message : "LeetCode sync failed",
    };
    return fallback;
  }
}

export async function syncHackerRankProfile(
  base: CodingProfileEntry,
  forceRefresh = false
): Promise<CodingProfileEntry> {
  if (!base.enabled) return base;
  if (base.statsSource === "manual-verified" && !forceRefresh) return base;

  const cached = syncCache.get("hackerrank");
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const res = await fetchWithTimeout(
      `https://www.hackerrank.com/rest/hackers/${encodeURIComponent(base.username)}/badges`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
        },
      }
    );

    if (!res.ok) {
      throw new Error(`HackerRank public REST returned HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      models?: Array<{
        badge_name?: string;
        stars?: number;
        current_points?: number;
      }>;
    };

    const models = json.models ?? [];
    const earned = models.filter((m) => (m.stars ?? 0) > 0);
    const maxStars = earned.reduce((acc, m) => Math.max(acc, m.stars ?? 0), 0);

    const result: CodingProfileEntry = {
      ...base,
      statsSource: "live-api",
      syncStatus: "synced",
      lastUpdatedAt: new Date().toISOString(),
      lastError: null,
      stats: {
        ...base.stats,
        totalBadges: earned.length,
        starRating: maxStars > 0 ? `${maxStars}★ Max Badge` : null,
      },
      badges: earned.map((b) => ({
        name: b.badge_name ?? "HackerRank Badge",
        level: b.stars ? `${b.stars}★` : undefined,
      })),
    };

    syncCache.set("hackerrank", {
      expiresAt: Date.now() + base.syncIntervalMinutes * 60_000,
      data: result,
    });
    return result;
  } catch (err) {
    return {
      ...base,
      syncStatus: base.statsSource === "manual-verified" ? "partial" : "unavailable",
      lastError: err instanceof Error ? err.message : "HackerRank API unavailable",
    };
  }
}

export async function syncCodeChefProfile(
  base: CodingProfileEntry,
  forceRefresh = false
): Promise<CodingProfileEntry> {
  if (!base.enabled) return base;
  if (base.statsSource === "manual-verified" && !forceRefresh) return base;

  const cached = syncCache.get("codechef");
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const res = await fetchWithTimeout(
      `https://www.codechef.com/users/${encodeURIComponent(base.username)}`,
      {
        headers: {
          Accept: "text/html",
          "User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
        },
      }
    );

    if (!res.ok) {
      throw new Error(`CodeChef returned HTTP ${res.status}`);
    }

    const html = await res.text();
    // Respect anti-bot / Cloudflare challenge gates cleanly without bypassing
    if (/cf-browser-verification|Just a moment|captcha/i.test(html)) {
      throw new Error("CodeChef protected by anti-bot challenge; manual admin verification supported.");
    }

    const ratingMatch = /class="rating-number">(\d+)/.exec(html);
    const highestMatch = /Highest Rating\s*(\d+)/i.exec(html);
    const starsMatch = /class="rating-star">([^<]+)/.exec(html);
    const globalRankMatch = /Global Rank[\s\S]*?<strong>(\d+)<\/strong>/i.exec(html);
    const countryRankMatch = /Country Rank[\s\S]*?<strong>(\d+)<\/strong>/i.exec(html);
    const solvedMatch = /Total Problems Solved:\s*(\d+)/i.exec(html);

    if (!ratingMatch && !solvedMatch) {
      throw new Error("Unable to parse public CodeChef statistics from response.");
    }

    const result: CodingProfileEntry = {
      ...base,
      statsSource: "live-api",
      syncStatus: "synced",
      lastUpdatedAt: new Date().toISOString(),
      lastError: null,
      stats: {
        ...base.stats,
        contestRating: ratingMatch ? Number(ratingMatch[1]) : null,
        highestRating: highestMatch ? Number(highestMatch[1]) : null,
        starRating: starsMatch ? starsMatch[1].trim() : null,
        globalRanking: globalRankMatch ? Number(globalRankMatch[1]) : null,
        countryRanking: countryRankMatch ? Number(countryRankMatch[1]) : null,
        totalSolved: solvedMatch ? Number(solvedMatch[1]) : null,
      },
    };

    syncCache.set("codechef", {
      expiresAt: Date.now() + base.syncIntervalMinutes * 60_000,
      data: result,
    });
    return result;
  } catch (err) {
    return {
      ...base,
      syncStatus: base.statsSource === "manual-verified" ? "partial" : "unavailable",
      lastError: err instanceof Error ? err.message : "CodeChef sync unavailable",
    };
  }
}

export async function syncGeeksForGeeksProfile(
  base: CodingProfileEntry,
  forceRefresh = false
): Promise<CodingProfileEntry> {
  if (!base.enabled) return base;
  if (base.statsSource === "manual-verified" && !forceRefresh) return base;

  const cached = syncCache.get("geeksforgeeks");
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const res = await fetchWithTimeout(
      `https://www.geeksforgeeks.org/user/${encodeURIComponent(base.username)}/`,
      {
        headers: {
          Accept: "text/html",
          "User-Agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
        },
      }
    );

    if (!res.ok) {
      throw new Error(`GeeksforGeeks returned HTTP ${res.status}`);
    }

    const html = await res.text();
    if (/captcha|verify you are human|Just a moment/i.test(html)) {
      throw new Error("GeeksforGeeks gated by anti-bot check; manual admin entry supported.");
    }

    const scoreMatch = /Coding Score[^0-9]*(\d+)/i.exec(html);
    const solvedMatch = /Problem Solved[^0-9]*(\d+)/i.exec(html);
    const streakMatch = /Longest Streak[^0-9]*(\d+)/i.exec(html);

    if (!scoreMatch && !solvedMatch) {
      throw new Error("Public GeeksforGeeks profile did not expose machine-readable statistics.");
    }

    const result: CodingProfileEntry = {
      ...base,
      statsSource: "live-api",
      syncStatus: "synced",
      lastUpdatedAt: new Date().toISOString(),
      lastError: null,
      stats: {
        ...base.stats,
        codingScore: scoreMatch ? Number(scoreMatch[1]) : null,
        totalSolved: solvedMatch ? Number(solvedMatch[1]) : null,
        currentStreak: streakMatch ? Number(streakMatch[1]) : null,
      },
    };

    syncCache.set("geeksforgeeks", {
      expiresAt: Date.now() + base.syncIntervalMinutes * 60_000,
      data: result,
    });
    return result;
  } catch (err) {
    return {
      ...base,
      syncStatus: base.statsSource === "manual-verified" ? "partial" : "unavailable",
      lastError: err instanceof Error ? err.message : "GeeksforGeeks sync unavailable",
    };
  }
}

export async function syncGitHubExtended(
  base: CodingProfileEntry,
  forceRefresh = false
) {
  const [gh, projects] = await Promise.all([
    getGitHubDashboardData(forceRefresh),
    getProjects(false),
  ]);

  const liveByGitHubUrl = new Map<string, { name: string; liveUrl: string | null; slug: string }>();
  for (const p of projects) {
    if (p.githubUrl) {
      liveByGitHubUrl.set(p.githubUrl.toLowerCase().replace(/\/$/, ""), {
        name: p.name,
        liveUrl: p.liveUrl ?? null,
        slug: p.slug,
      });
    }
  }

  const enrichedRepos: Array<
    GitHubRepoSummary & {
      liveDeploymentUrl?: string | null;
      portfolioSlug?: string | null;
    }
  > = gh.repos.map((r) => {
    const match = liveByGitHubUrl.get(r.htmlUrl.toLowerCase().replace(/\/$/, ""));
    return {
      ...r,
      liveDeploymentUrl: match?.liveUrl ?? r.homepage ?? null,
      portfolioSlug: match?.slug ?? null,
    };
  });

  const heatmap: Record<string, number> = {};
  for (const r of gh.repos) {
    const d = r.updatedAt.slice(0, 10);
    heatmap[d] = (heatmap[d] ?? 0) + 1;
  }
  for (const ev of gh.recentActivity) {
    const d = ev.createdAt.slice(0, 10);
    heatmap[d] = (heatmap[d] ?? 0) + 1;
  }

  const pushEvents = gh.recentActivity.filter((e) => e.type === "Push").length;
  const prEvents = gh.recentActivity.filter((e) => e.type === "PullRequest").length;
  const issueEvents = gh.recentActivity.filter((e) => e.type === "Issues").length;

  const entry: CodingProfileEntry = {
    ...base,
    statsSource: gh.source === "github-api" ? "live-api" : "manual-verified",
    syncStatus: gh.rateLimited ? "partial" : "synced",
    lastUpdatedAt: gh.lastSyncedAt,
    lastError: gh.warning ?? null,
    stats: {
      ...base.stats,
      publicRepos: gh.profile.publicRepos,
      followers: gh.profile.followers,
      following: gh.profile.following,
      totalStars: gh.totalStars,
      totalForks: gh.totalForks,
      totalContributions: gh.recentActivity.length > 0 ? gh.recentActivity.length : null,
      commits: pushEvents > 0 ? pushEvents : null,
      pullRequests: prEvents > 0 ? prEvents : null,
      issues: issueEvents > 0 ? issueEvents : null,
    },
    languages: gh.languages.map((l) => ({ name: l.name, count: l.count })),
    heatmap,
  };

  return {
    entry,
    github: gh,
    enrichedRepos,
  };
}

export async function getUnifiedCodingSummary(forceRefresh = false) {
  const [entries, certifications] = await Promise.all([
    getCodingProfileEntries(false),
    getCertifications(false),
  ]);

  const byId = new Map(entries.map((e) => [e.id, e]));

  const [leetcode, hackerrank, codechef, geeksforgeeks, ghExtended] = await Promise.all([
    byId.has("leetcode") ? syncLeetCodeProfile(byId.get("leetcode")!, forceRefresh) : Promise.resolve(null),
    byId.has("hackerrank") ? syncHackerRankProfile(byId.get("hackerrank")!, forceRefresh) : Promise.resolve(null),
    byId.has("codechef") ? syncCodeChefProfile(byId.get("codechef")!, forceRefresh) : Promise.resolve(null),
    byId.has("geeksforgeeks") ? syncGeeksForGeeksProfile(byId.get("geeksforgeeks")!, forceRefresh) : Promise.resolve(null),
    byId.has("github") ? syncGitHubExtended(byId.get("github")!, forceRefresh) : Promise.resolve(null),
  ]);

  const linkedin = byId.get("linkedin") ?? null;
  const customPlatforms = entries.filter(
    (e) =>
      !["leetcode", "hackerrank", "codechef", "geeksforgeeks", "github", "linkedin"].includes(e.id)
  );

  const profiles = [
    leetcode,
    hackerrank,
    codechef,
    geeksforgeeks,
    ghExtended?.entry ?? null,
    linkedin,
    ...customPlatforms,
  ]
    .filter((p): p is CodingProfileEntry => Boolean(p))
    .sort((a, b) => a.order - b.order);

  // Aggregate cross-platform solved problems only from platforms with real verified numbers
  const solvedPlatforms = profiles.filter(
    (p) => p.category === "competitive-coding" && typeof p.stats.totalSolved === "number"
  );
  const crossPlatformSolvedSum =
    solvedPlatforms.length > 0
      ? solvedPlatforms.reduce((sum, p) => sum + (p.stats.totalSolved ?? 0), 0)
      : null;

  const codingBadgesCount = profiles.reduce(
    (sum, p) => sum + (p.stats.totalBadges ?? p.badges.length ?? 0),
    0
  );
  const visualCertBadges = certifications.filter((c) => Boolean(c.badgeImage));

  // Combined programming language distribution across coding platforms + GitHub
  const langTotals = new Map<string, number>();
  for (const p of profiles) {
    for (const l of p.languages) {
      langTotals.set(l.name, (langTotals.get(l.name) ?? 0) + l.count);
    }
  }
  const combinedLanguages = Array.from(langTotals.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Combined heatmap
  const combinedHeatmap: Record<string, number> = {};
  for (const p of profiles) {
    for (const [day, count] of Object.entries(p.heatmap)) {
      combinedHeatmap[day] = (combinedHeatmap[day] ?? 0) + count;
    }
  }

  return {
    lastSyncedAt: new Date().toISOString(),
    crossPlatformDisclaimer:
      "Cross-platform problem totals represent the sum of platform-reported solved counts; the same algorithm problem may appear on multiple platforms.",
    summary: {
      totalPlatforms: profiles.length,
      competitivePlatforms: profiles.filter((p) => p.category === "competitive-coding").length,
      crossPlatformSolvedSum,
      solvedReportingPlatforms: solvedPlatforms.length,
      totalCodingBadges: codingBadgesCount,
      totalVerifiedPortfolioBadges: visualCertBadges.length,
      publicRepositories: ghExtended?.entry.stats.publicRepos ?? 0,
      githubStars: ghExtended?.entry.stats.totalStars ?? 0,
      githubForks: ghExtended?.entry.stats.totalForks ?? 0,
    },
    profiles,
    combinedLanguages,
    combinedHeatmap,
    github: ghExtended?.github ?? null,
    enrichedRepos: ghExtended?.enrichedRepos ?? [],
    verifiedSkillBadges: visualCertBadges
      .filter((c) => ["Programming", "Databases", "Cybersecurity", "AI & Generative AI"].includes(c.category))
      .slice(0, 10),
  };
}
