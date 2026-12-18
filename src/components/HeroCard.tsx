import React from "react";
import satori, { type Font } from "satori";
import { CANVAS_WIDTH, type ThemeTokens } from "../theme.js";
import type { GitHubStats, ProfileConfig } from "../types.js";

export const HERO_HEIGHT = 204;

interface HeroCardProps {
  profile: ProfileConfig;
  stats: GitHubStats;
  theme: ThemeTokens;
}

export function HeroCard({ profile, stats, theme }: HeroCardProps) {
  const sinceYear = stats.createdAt ? stats.createdAt.slice(0, 4) : "2015";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: CANVAS_WIDTH,
        height: HERO_HEIGHT,
        backgroundColor: theme.cardBg,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 10,
        fontFamily: "Geist",
        overflow: "hidden",
      }}
    >
      {/* Top spec bar */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 38,
          paddingLeft: 24,
          paddingRight: 24,
          borderBottom: `1px solid ${theme.divider}`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            fontFamily: "Geist Mono",
            fontSize: 11,
            letterSpacing: "0.08em",
            color: theme.inkMuted,
          }}
        >
          <span style={{ color: theme.accentMono, fontWeight: 500 }}>00</span>
          <span style={{ color: theme.inkSubtle }}>/</span>
          <span>PROFILE</span>
          <span style={{ color: theme.inkSubtle }}>·</span>
          <span style={{ color: theme.inkSecondary }}>{profile.handle.toUpperCase()}</span>
        </div>

        {/* Status pill with fixed width so animated dot coordinates are pixel-exact */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-end",
            width: 96,
            paddingLeft: 18,
            paddingRight: 11,
            height: 22,
            borderRadius: 999,
            backgroundColor: theme.tagBg,
            border: `1px solid ${theme.tagBorder}`,
            fontFamily: "Geist Mono",
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: "0.09em",
            color: theme.inkSecondary,
          }}
        >
          <span>{profile.status}</span>
        </div>
      </div>

      {/* Main identity area */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          paddingTop: 22,
          paddingLeft: 24,
          paddingRight: 24,
          paddingBottom: 16,
          flexGrow: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 615,
          }}
        >
          {/* Reserved space for animated vector stroke-draw wordmark (overlaid at x=24, y=58) */}
          <div style={{ display: "flex", height: 42 }} />

          <div
            style={{
              display: "flex",
              marginTop: 10,
              fontSize: 14.5,
              lineHeight: 1.45,
              color: theme.inkSecondary,
            }}
          >
            {profile.bio}
          </div>
        </div>

        {/* Right metadata column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 5,
            paddingTop: 4,
            fontFamily: "Geist Mono",
            fontSize: 10.5,
            letterSpacing: "0.06em",
            color: theme.inkMuted,
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <span style={{ color: theme.inkSubtle }}>EST</span>
            <span style={{ color: theme.inkSecondary }}>{sinceYear}</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <span style={{ color: theme.inkSubtle }}>REPOS</span>
            <span style={{ color: theme.inkSecondary }}>{stats.publicRepoCount} PUBLIC</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <span style={{ color: theme.inkSubtle }}>FOCUS</span>
            <span style={{ color: theme.inkSecondary }}>{profile.focusSummary}</span>
          </div>
        </div>
      </div>

      {/* Bottom focus tags strip */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingLeft: 24,
          paddingRight: 24,
          paddingBottom: 18,
        }}
      >
        {profile.focus.map((tag) => (
          <div
            key={tag}
            style={{
              display: "flex",
              alignItems: "center",
              height: 24,
              paddingLeft: 10,
              paddingRight: 10,
              borderRadius: 6,
              backgroundColor: theme.tagBg,
              border: `1px solid ${theme.tagBorder}`,
              fontFamily: "Geist Mono",
              fontSize: 10.5,
              letterSpacing: "0.02em",
              color: theme.tagText,
            }}
          >
            {tag}
          </div>
        ))}
      </div>
    </div>
  );
}

export async function buildHeroOverlay(
  profile: ProfileConfig,
  theme: ThemeTokens,
  fonts: Font[],
): Promise<{
  css: string;
  overlay: string;
}> {
  // Render each letter of the display name via Satori so we get crisp Geist vector paths
  const wordmarkSvg = await satori(
    React.createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          fontFamily: "Geist",
          fontSize: 40,
          fontWeight: 600,
          letterSpacing: "-0.035em",
          lineHeight: 1.05,
          color: theme.inkPrimary,
        },
      },
      ...profile.name.split("").map((ch, idx) =>
        React.createElement("span", { key: idx }, ch),
      ),
    ),
    { width: 320, height: 50, fonts },
  );

  const letterPaths = [...wordmarkSvg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);

  const strokeLayer = letterPaths
    .map(
      (d, i) =>
        `<path class="wm-stroke" pathLength="1" style="animation-delay:${(i * 0.1).toFixed(2)}s" d="${d}" fill="none" stroke="${theme.inkPrimary}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />`,
    )
    .join("");

  const fillLayer = letterPaths
    .map(
      (d, i) =>
        `<path class="wm-fill" style="animation-delay:${(0.55 + i * 0.08).toFixed(2)}s" d="${d}" fill="${theme.inkPrimary}" />`,
    )
    .join("");

  const dotX = CANVAS_WIDTH - 24 - 96 + 13;
  const dotY = 19;

  const css = `
    .wm-stroke { opacity: 0; }
    .wm-fill { opacity: 1; }
    @media (prefers-reduced-motion: no-preference) {
      @keyframes wmDraw {
        0% { stroke-dashoffset: 1; opacity: 1; }
        78% { stroke-dashoffset: 0; opacity: 1; }
        100% { stroke-dashoffset: 0; opacity: 0; }
      }
      @keyframes wmFill {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }
      @keyframes ruleSweep {
        0% { transform: scaleX(0); opacity: 0.7; }
        80% { transform: scaleX(1); opacity: 0.55; }
        100% { transform: scaleX(1); opacity: 0; }
      }
      @keyframes statusPulse {
        0%, 100% { opacity: 0.55; transform: scale(1); }
        50% { opacity: 0.08; transform: scale(2.2); }
      }
      .wm-stroke {
        stroke-dasharray: 1 1;
        animation: wmDraw 1.25s cubic-bezier(0.55, 0, 0.2, 1) both;
      }
      .wm-fill {
        animation: wmFill 0.55s ease-out both;
      }
      .hero-sweep {
        transform-box: fill-box;
        transform-origin: 0 50%;
        animation: ruleSweep 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.55s both;
      }
      .status-ring {
        transform-box: fill-box;
        transform-origin: center;
        animation: statusPulse 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
    }
  `;

  const overlay = `
    <g aria-label="${profile.name}" transform="translate(24, 58)">
      ${fillLayer}
      ${strokeLayer}
    </g>
    <rect class="hero-sweep" x="1" y="37.5" width="${CANVAS_WIDTH - 2}" height="1" fill="${theme.inkPrimary}" opacity="0" />
    <g aria-hidden="true">
      <circle class="status-ring" cx="${dotX}" cy="${dotY}" r="3.1" fill="${theme.statusDot}" opacity="0.45" />
      <circle cx="${dotX}" cy="${dotY}" r="2.7" fill="${theme.statusDot}" />
    </g>
  `;

  return { css, overlay };
}
