export interface CodingProfileStatus {
  platform: "LeetCode" | "HackerRank" | "CodeChef" | "GeeksforGeeks";
  handle: string;
  url: string;
  liveStatsAvailable: boolean;
  statsSource: "public-api" | "verified-link-only";
  totalSolved?: number | null;
  easySolved?: number | null;
  mediumSolved?: number | null;
  hardSolved?: number | null;
  ranking?: number | null;
  badges?: Array<{ name: string }>;
  note: string;
}

let cachedProfiles: { expiresAt: number; items: CodingProfileStatus[] } | null = null;
const CACHE_TTL_MS = 15 * 60 * 1000;

async function fetchLeetCodeStats(username: string): Promise<CodingProfileStatus> {
  const base: CodingProfileStatus = {
    platform: "LeetCode",
    handle: username,
    url: `https://leetcode.com/u/${username}`,
    liveStatsAvailable: false,
    statsSource: "verified-link-only",
    note: "Verified DSA practice profile; live counts unavailable when external GraphQL API is unreachable.",
  };

  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
      },
      body: JSON.stringify({
        query: `
          query userProfile($username: String!) {
            matchedUser(username: $username) {
              profile { ranking }
              badges { displayName }
              submitStatsGlobal {
                acSubmissionNum { difficulty count }
              }
            }
          }
        `,
        variables: { username },
      }),
      next: { revalidate: 900 },
    });

    if (!res.ok) return base;
    const json = (await res.json()) as {
      data?: {
        matchedUser?: {
          profile?: { ranking?: number };
          badges?: Array<{ displayName: string }>;
          submitStatsGlobal?: {
            acSubmissionNum?: Array<{ difficulty: string; count: number }>;
          };
        };
      };
    };

    const user = json.data?.matchedUser;
    if (!user) return base;

    const ac = user.submitStatsGlobal?.acSubmissionNum ?? [];
    const getCount = (diff: string) => ac.find((d) => d.difficulty === diff)?.count ?? null;

    return {
      platform: "LeetCode",
      handle: username,
      url: `https://leetcode.com/u/${username}`,
      liveStatsAvailable: true,
      statsSource: "public-api",
      totalSolved: getCount("All"),
      easySolved: getCount("Easy"),
      mediumSolved: getCount("Medium"),
      hardSolved: getCount("Hard"),
      ranking: user.profile?.ranking ?? null,
      badges: (user.badges ?? []).map((b) => ({ name: b.displayName })),
      note: "Live statistics retrieved via official LeetCode GraphQL endpoint.",
    };
  } catch {
    return base;
  }
}

export async function getCodingProfilesDashboardData(): Promise<CodingProfileStatus[]> {
  if (cachedProfiles && cachedProfiles.expiresAt > Date.now()) {
    return cachedProfiles.items;
  }

  const leetcode = await fetchLeetCodeStats("charan2026");

  const items: CodingProfileStatus[] = [
    leetcode,
    {
      platform: "HackerRank",
      handle: "24b11ai195",
      url: "https://hackerrank.com/profile/24b11ai195",
      liveStatsAvailable: false,
      statsSource: "verified-link-only",
      note: "Verified profile link from resume (no unauthenticated public stats API; visit profile directly).",
    },
    {
      platform: "CodeChef",
      handle: "charan70",
      url: "https://codechef.com/users/charan70",
      liveStatsAvailable: false,
      statsSource: "verified-link-only",
      note: "Verified profile link from resume (no unauthenticated public API; visit profile directly).",
    },
    {
      platform: "GeeksforGeeks",
      handle: "24b11az6df",
      url: "https://geeksforgeeks.org/profile/24b11az6df",
      liveStatsAvailable: false,
      statsSource: "verified-link-only",
      note: "Verified profile link from resume (no unauthenticated public API; visit profile directly).",
    },
  ];

  cachedProfiles = { expiresAt: Date.now() + CACHE_TTL_MS, items };
  return items;
}
