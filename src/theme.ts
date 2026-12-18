export type ThemeMode = "dark" | "light";

export interface ThemeTokens {
  mode: ThemeMode;
  cardBg: string;
  cardBgSubtle: string;
  cardBorder: string;
  divider: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  inkSubtle: string;
  tagBg: string;
  tagBorder: string;
  tagText: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  statusDot: string;
  statusGlow: string;
  heatRamp: [string, string, string, string, string];
  barTrack: string;
  accentMono: string;
}

export const THEMES: Record<ThemeMode, ThemeTokens> = {
  dark: {
    mode: "dark",
    cardBg: "#111318",
    cardBgSubtle: "#161920",
    cardBorder: "#242934",
    divider: "#1d222c",
    inkPrimary: "#f3f5f8",
    inkSecondary: "#9ca5b4",
    inkMuted: "#687385",
    inkSubtle: "#3e4654",
    tagBg: "#171b22",
    tagBorder: "#262c38",
    tagText: "#c5cdd9",
    badgeBg: "#191e27",
    badgeBorder: "#2e3645",
    badgeText: "#e6ebf2",
    statusDot: "#34d399",
    statusGlow: "rgba(52, 211, 153, 0.28)",
    heatRamp: ["#1b202a", "#334155", "#5c708a", "#9fb3cc", "#f3f5f8"],
    barTrack: "#1a1f28",
    accentMono: "#d5dce6",
  },
  light: {
    mode: "light",
    cardBg: "#fafafa",
    cardBgSubtle: "#f3f4f6",
    cardBorder: "#e2e5eb",
    divider: "#eaecef",
    inkPrimary: "#0d1117",
    inkSecondary: "#4b5563",
    inkMuted: "#7d8796",
    inkSubtle: "#c4cbd6",
    tagBg: "#f2f4f7",
    tagBorder: "#e2e6ec",
    tagText: "#334155",
    badgeBg: "#ffffff",
    badgeBorder: "#d6dbe3",
    badgeText: "#0f172a",
    statusDot: "#10b981",
    statusGlow: "rgba(16, 185, 129, 0.24)",
    heatRamp: ["#ebedf2", "#c8d0dc", "#8c97a8", "#4b5563", "#0d1117"],
    barTrack: "#eceff3",
    accentMono: "#1f2937",
  },
};

export const CANVAS_WIDTH = 840;
export const HALF_WIDTH = 420;
export const HALF_GUTTER = 6; // 6px inner margin on left/right halves => 12px total gap between columns
