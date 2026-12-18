import React from "react";
import { CANVAS_WIDTH, HALF_GUTTER, HALF_WIDTH, type ThemeTokens } from "../theme.js";
import type { ProjectConfig, RepoLiveMeta } from "../types.js";

export const PROJECT_FULL_HEIGHT = 148;
export const PROJECT_HALF_HEIGHT = 180;
const BOTTOM_SPACE = 12;

interface ProjectTileProps {
  project: ProjectConfig;
  liveMeta?: RepoLiveMeta;
  theme: ThemeTokens;
  halfSide?: "left" | "right";
}

function formatHost(url?: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/^https?:\/\//, "");
  }
}

export function ProjectTile({ project, liveMeta, theme, halfSide }: ProjectTileProps) {
  const isHalf = project.layout === "half";
  const width = isHalf ? HALF_WIDTH : CANVAS_WIDTH;
  const totalHeight = isHalf ? PROJECT_HALF_HEIGHT : PROJECT_FULL_HEIGHT;
  const cardHeight = totalHeight - BOTTOM_SPACE;

  const padLeft = isHalf && halfSide === "right" ? HALF_GUTTER : 0;
  const padRight = isHalf && halfSide === "left" ? HALF_GUTTER : 0;

  const langName = liveMeta?.primaryLanguage ?? project.tags[0] ?? "Code";
  const langColor = liveMeta?.primaryLanguageColor ?? theme.inkMuted;
  const host = formatHost(project.homepage ?? liveMeta?.homepageUrl);
  const badgeText = liveMeta?.latestRelease ?? project.badge;

  return (
    <div
      style={{
        display: "flex",
        width,
        height: totalHeight,
        paddingLeft: padLeft,
        paddingRight: padRight,
        paddingBottom: BOTTOM_SPACE,
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: cardHeight,
          backgroundColor: theme.cardBg,
          border: `1px solid ${theme.cardBorder}`,
          borderRadius: 10,
          paddingTop: 16,
          paddingBottom: 16,
          paddingLeft: 20,
          paddingRight: 20,
        }}
      >
        {/* Top metadata row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              fontFamily: "Geist Mono",
              fontSize: 10,
              letterSpacing: "0.08em",
              color: theme.inkMuted,
            }}
          >
            <span>{project.kind.toUpperCase()}</span>
            {badgeText ? (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 6,
                  paddingRight: 6,
                  height: 17,
                  borderRadius: 4,
                  backgroundColor: theme.badgeBg,
                  border: `1px solid ${theme.badgeBorder}`,
                  color: theme.badgeText,
                  fontSize: 9,
                  fontWeight: 500,
                }}
              >
                {badgeText}
              </span>
            ) : null}
          </div>

          {/* Corner link indicator */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "Geist Mono",
              fontSize: 10.5,
              color: theme.inkMuted,
            }}
          >
            {!isHalf && host ? <span>{host}</span> : null}
            <span style={{ color: theme.inkSecondary, fontSize: 13 }}>↗</span>
          </div>
        </div>

        {/* Title & description */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 5,
            marginTop: 6,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "baseline",
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 19,
                fontWeight: 600,
                letterSpacing: "-0.025em",
                color: theme.inkPrimary,
                lineHeight: 1.15,
              }}
            >
              {project.name}
            </span>
            <span
              style={{
                fontFamily: "Geist Mono",
                fontSize: 10.5,
                color: theme.inkMuted,
              }}
            >
              {project.repo}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 12.8,
              lineHeight: 1.45,
              color: theme.inkSecondary,
            }}
          >
            {project.description}
          </div>
        </div>

        {/* Footer tags & primary language */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            {project.tags.slice(0, isHalf ? 3 : 5).map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 21,
                  paddingLeft: 8,
                  paddingRight: 8,
                  borderRadius: 5,
                  backgroundColor: theme.tagBg,
                  border: `1px solid ${theme.tagBorder}`,
                  fontFamily: "Geist Mono",
                  fontSize: 10,
                  color: theme.tagText,
                }}
              >
                {tag}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              fontFamily: "Geist Mono",
              fontSize: 10.5,
              color: theme.inkMuted,
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: 99,
                backgroundColor: langColor,
              }}
            />
            <span style={{ color: theme.inkSecondary }}>{langName}</span>
            {liveMeta && liveMeta.stars > 0 ? (
              <span>· ★ {liveMeta.stars}</span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
