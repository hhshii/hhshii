export interface ProfileConfig {
  username: string;
  name: string;
  handle: string;
  bio: string;
  status: string;
  focusSummary: string;
  focus: string[];
  website?: string;
}

export interface ProjectConfig {
  id: string;
  repo: string;
  name: string;
  kind: string;
  layout: "full" | "half";
  description: string;
  tags: string[];
  homepage?: string;
  badge?: string;
}

export interface SkillGroupConfig {
  category: string;
  items: string[];
}

export interface TimelineEntryConfig {
  date: string;
  title: string;
  detail: string;
}

export interface ContentConfig {
  profile: ProfileConfig;
  projects: ProjectConfig[];
  skills: SkillGroupConfig[];
  timeline: TimelineEntryConfig[];
  footer: {
    note: string;
  };
}

export interface ContributionDay {
  date: string;
  count: number;
  weekday: number;
}

export interface LanguageSlice {
  name: string;
  color: string;
  bytes: number;
  percent: number;
}

export interface RepoLiveMeta {
  fullName: string;
  stars: number;
  forks: number;
  primaryLanguage: string | null;
  primaryLanguageColor: string | null;
  latestRelease: string | null;
  homepageUrl: string | null;
  pushedAt: string;
}

export interface GitHubStats {
  username: string;
  fetchedAt: string;
  createdAt: string;
  followers: number;
  following: number;
  publicRepoCount: number;
  totalPublicStars: number;
  contributionsLastYear: number;
  commitsLastYear: number;
  prsTotal: number;
  prsMerged: number;
  prsOpen: number;
  issuesTotal: number;
  issuesClosed: number;
  activeDays: number;
  bestDayCount: number;
  weeks: ContributionDay[][];
  languages: LanguageSlice[];
  repos: Record<string, RepoLiveMeta>;
}
