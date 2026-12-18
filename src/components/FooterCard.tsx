import React from "react";
import { CANVAS_WIDTH, type ThemeTokens } from "../theme.js";
import type { ContentConfig, GitHubStats } from "../types.js";

export const FOOTER_HEIGHT = 42;

interface FooterCardProps {
  content: ContentConfig;
  stats: GitHubStats;
  theme: ThemeTokens;
}

export function FooterCard({ content, stats, theme }: FooterCardProps) {
  const updated = stats.fetchedAt.slice(0, 10);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: CANVAS_WIDTH,
        height: FOOTER_HEIGHT,
        paddingLeft: 4,
        paddingRight: 4,
        borderTop: `1px solid ${theme.divider}`,
        fontFamily: "Geist Mono",
        fontSize: 10,
        letterSpacing: "0.08em",
        color: theme.inkMuted,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ color: theme.inkSecondary, fontWeight: 500 }}>
          {content.profile.name.toUpperCase()}
        </span>
        <span style={{ color: theme.inkSubtle }}>/</span>
        <span>{content.profile.handle.toUpperCase()}</span>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span>{content.footer.note}</span>
        <span style={{ color: theme.inkSubtle }}>·</span>
        <span style={{ color: theme.inkSecondary }}>SYNC {updated}</span>
      </div>
    </div>
  );
}
