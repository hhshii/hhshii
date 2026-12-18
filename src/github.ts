import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ContributionDay, GitHubStats, LanguageSlice, RepoLiveMeta } from "./types.js";

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    name
    createdAt
    followers { totalCount }
    following { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, orderBy: {field: PUSHED_AT, direction: DESC}) {
      totalCount
      nodes {
        nameWithOwner
        stargazerCount
        forkCount
        isPrivate
        isArchived
        pushedAt
        homepageUrl
        latestRelease { tagName }
        primaryLanguage { name color }
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            weekday
          }
        }
      }
    }
    pullRequests(states: [OPEN, CLOSED, MERGED]) { totalCount }
    mergedPullRequests: pullRequests(states: MERGED) { totalCount }
    openPullRequests: pullRequests(states: OPEN) { totalCount }
    issues(states: [OPEN, CLOSED]) { totalCount }
    closedIssues: issues(states: CLOSED) { totalCount }
  }
}
`;

interface RawGraphQLUser {
  login: string;
  createdAt: string;
  followers: { totalCount: number };
  following: { totalCount: number };
  repositories: {
    totalCount: number;
    nodes: Array<{
      nameWithOwner?: string;
      name?: string;
      stargazerCount: number;
      forkCount: number;
      isPrivate: boolean;
      isArchived: boolean;
      pushedAt: string;
      homepageUrl: string | null;
      latestRelease: { tagName: string } | null;
      primaryLanguage: { name: string; color: string | null } | null;
      languages: {
        edges: Array<{
          size: number;
          node: { name: string; color: string | null };
        }>;
      };
    }>;
  };
  contributionsCollection: {
    totalCommitContributions: number;
    restrictedContributionsCount: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: Array<{
        contributionDays: Array<{
          date: string;
          contributionCount: number;
          weekday: number;
        }>;
      }>;
    };
  };
  pullRequests: { totalCount: number };
  mergedPullRequests: { totalCount: number };
  openPullRequests: { totalCount: number };
  issues: { totalCount: number };
  closedIssues: { totalCount: number };
}

function resolveGitHubToken(): string | null {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    const token = execFileSync("gh", ["auth", "token"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return token || null;
  } catch {
    return null;
  }
}

function normalizeUser(user: RawGraphQLUser, fetchedAt: string): GitHubStats {
  // Strictly public, non-archived repos for public profile display
  const publicRepos = user.repositories.nodes.filter((r) => !r.isPrivate);

  const langTotals = new Map<string, { bytes: number; color: string }>();
  let totalBytes = 0;
  let totalPublicStars = 0;
  const repos: Record<string, RepoLiveMeta> = {};

  for (const repo of publicRepos) {
    const fullName = repo.nameWithOwner ?? `${user.login}/${repo.name ?? ""}`;
    totalPublicStars += repo.stargazerCount;
    repos[fullName.toLowerCase()] = {
      fullName,
      stars: repo.stargazerCount,
      forks: repo.forkCount,
      primaryLanguage: repo.primaryLanguage?.name ?? null,
      primaryLanguageColor: repo.primaryLanguage?.color ?? null,
      latestRelease: repo.latestRelease?.tagName ?? null,
      homepageUrl: repo.homepageUrl ?? null,
      pushedAt: repo.pushedAt,
    };

    for (const edge of repo.languages?.edges ?? []) {
      const prev = langTotals.get(edge.node.name);
      const bytes = (prev?.bytes ?? 0) + edge.size;
      const color = edge.node.color ?? prev?.color ?? "#8b949e";
      langTotals.set(edge.node.name, { bytes, color });
      totalBytes += edge.size;
    }
  }

  const sortedLangs = Array.from(langTotals.entries()).sort((a, b) => b[1].bytes - a[1].bytes);
  const top5 = sortedLangs.slice(0, 5);
  const otherBytes = sortedLangs.slice(5).reduce((sum, [, v]) => sum + v.bytes, 0);

  const languages: LanguageSlice[] = top5.map(([name, info]) => ({
    name,
    color: info.color,
    bytes: info.bytes,
    percent: totalBytes > 0 ? (info.bytes / totalBytes) * 100 : 0,
  }));

  if (otherBytes > 0 && totalBytes > 0) {
    languages.push({
      name: "Other",
      color: "#6e7681",
      bytes: otherBytes,
      percent: (otherBytes / totalBytes) * 100,
    });
  }

  const rawWeeks = user.contributionsCollection.contributionCalendar.weeks;
  const weeks: ContributionDay[][] = rawWeeks.map((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      weekday: d.weekday,
    })),
  );

  let activeDays = 0;
  let bestDayCount = 0;
  for (const w of weeks) {
    for (const d of w) {
      if (d.count > 0) activeDays += 1;
      if (d.count > bestDayCount) bestDayCount = d.count;
    }
  }

  return {
    username: user.login,
    fetchedAt,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    following: user.following.totalCount,
    publicRepoCount: publicRepos.length,
    totalPublicStars,
    contributionsLastYear: user.contributionsCollection.contributionCalendar.totalContributions,
    commitsLastYear:
      user.contributionsCollection.totalCommitContributions +
      user.contributionsCollection.restrictedContributionsCount,
    prsTotal: user.pullRequests.totalCount,
    prsMerged: user.mergedPullRequests.totalCount,
    prsOpen: user.openPullRequests.totalCount,
    issuesTotal: user.issues.totalCount,
    issuesClosed: user.closedIssues.totalCount,
    activeDays,
    bestDayCount,
    weeks,
    languages,
    repos,
  };
}

export async function fetchGitHubStats(username: string, rootDir: string): Promise<GitHubStats> {
  const cachePath = path.join(rootDir, ".cache", "github-stats.json");
  const snapshotPath = path.join(rootDir, ".gh_profile_snapshot.json");

  if (process.env.OFFLINE === "1") {
    for (const candidate of [cachePath, snapshotPath]) {
      try {
        const raw = JSON.parse(await readFile(candidate, "utf8"));
        if (raw.username && raw.weeks) return raw as GitHubStats;
        if (raw.data?.user) {
          return normalizeUser(raw.data.user as RawGraphQLUser, new Date().toISOString());
        }
      } catch {
        // try next
      }
    }
    throw new Error("OFFLINE=1 set, but no cached GitHub stats found.");
  }

  const token = resolveGitHubToken();
  if (!token) {
    throw new Error("Missing GITHUB_TOKEN / GH_TOKEN and `gh auth token` is unavailable.");
  }

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": `${username}-profile-builder`,
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login: username },
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL error: ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as {
    data?: { user?: RawGraphQLUser };
    errors?: Array<{ message: string }>;
  };

  if (payload.errors?.length || !payload.data?.user) {
    throw new Error(
      `GitHub GraphQL returned errors: ${JSON.stringify(payload.errors ?? payload)}`,
    );
  }

  const stats = normalizeUser(payload.data.user, new Date().toISOString());

  await mkdir(path.dirname(cachePath), { recursive: true });
  await writeFile(cachePath, JSON.stringify(stats, null, 2), "utf8");

  return stats;
}
