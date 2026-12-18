import React from "react";
import { CANVAS_WIDTH, type ThemeTokens } from "../theme.js";
import type { GitHubStats } from "../types.js";
import { escapeXml } from "../svg-animate.js";

export const GITHUB_CARD_HEIGHT = 254;

// Exact geometry constants shared between Satori layout and SVG animated overlay
const PAD_X = 24;
const INNER_W = CANVAS_WIDTH - PAD_X * 2; // 792px
const HEATMAP_Y = 66;
const LANG_BAR_Y = 211;
const LANG_BAR_H = 7;

interface GitHubStatsCardProps {
  stats: GitHubStats;
  theme: ThemeTokens;
}

export function GitHubStatsCard({ stats, theme }: GitHubStatsCardProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: CANVAS_WIDTH,
        height: GITHUB_CARD_HEIGHT,
        backgroundColor: theme.cardBg,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 10,
        fontFamily: "Geist",
        overflow: "hidden",
      }}
    >
      {/* Top header */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 38,
          paddingLeft: PAD_X,
          paddingRight: PAD_X,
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
          <span style={{ color: theme.accentMono, fontWeight: 500 }}>01</span>
          <span style={{ color: theme.inkSubtle }}>/</span>
          <span>GITHUB ACTIVITY</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            fontFamily: "Geist Mono",
            fontSize: 11,
            letterSpacing: "0.04em",
            color: theme.inkMuted,
          }}
        >
          <span style={{ color: theme.inkPrimary, fontWeight: 600 }}>
            {stats.contributionsLastYear.toLocaleString("en-US")}
          </span>
          <span>CONTRIBUTIONS IN THE LAST YEAR</span>
        </div>
      </div>

      {/* Contribution wall zone (53 weeks x 7 days rendered as animated SVG overlay) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: 144,
          paddingLeft: PAD_X,
          paddingRight: PAD_X,
          paddingTop: 10,
          borderBottom: `1px solid ${theme.divider}`,
        }}
      >
        {/* Top-right intensity legend */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "flex-end",
            alignItems: "center",
            height: 14,
            fontFamily: "Geist Mono",
            fontSize: 9.5,
            letterSpacing: "0.05em",
            color: theme.inkMuted,
            gap: 4,
          }}
        >
          <span>LESS</span>
          {theme.heatRamp.map((hex, i) => (
            <div
              key={i}
              style={{
                width: 9,
                height: 9,
                borderRadius: 2,
                backgroundColor: hex,
              }}
            />
          ))}
          <span>MORE</span>
        </div>
      </div>

      {/* Languages zone */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          paddingLeft: PAD_X,
          paddingRight: PAD_X,
          paddingTop: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Geist Mono",
            fontSize: 10,
            letterSpacing: "0.08em",
            color: theme.inkMuted,
          }}
        >
          <span>TOP LANGUAGES · PUBLIC REPOS</span>
          <span>BY CODEBASE WEIGHT</span>
        </div>

        {/* Spacer for animated horizontal bar */}
        <div style={{ display: "flex", height: 22 }} />

        {/* Legend row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
            fontFamily: "Geist Mono",
            fontSize: 10.5,
          }}
        >
          {stats.languages.map((lang) => (
            <div
              key={lang.name}
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 99,
                  backgroundColor: lang.color,
                }}
              />
              <span style={{ color: theme.inkPrimary, fontWeight: 500 }}>{lang.name}</span>
              <span style={{ color: theme.inkMuted }}>{lang.percent.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function heatLevel(count: number, maxCount: number): number {
  if (count <= 0) return 0;
  const max = Math.max(maxCount, 4);
  const ratio = count / max;
  if (ratio <= 0.2) return 1;
  if (ratio <= 0.45) return 2;
  if (ratio <= 0.72) return 3;
  return 4;
}

export function buildGitHubOverlay(stats: GitHubStats, theme: ThemeTokens): {
  css: string;
  overlay: string;
} {
  const weeks = stats.weeks.slice(-53);
  const cols = weeks.length;
  const gap = 3;
  // Exact fit to INNER_W (792px): for 53 weeks => cell = 12, 53*12 + 52*3 = 792
  const cell = Number(((INNER_W - (cols - 1) * gap) / cols).toFixed(2));
  const rowCell = 12;
  const rowGap = 3;

  const rects: string[] = [];
  const monthLabels: string[] = [];
  let lastMonth = -1;
  let lastLabelX = -100;

  for (let c = 0; c < cols; c++) {
    const x = Number((PAD_X + c * (cell + gap)).toFixed(2));
    const week = weeks[c];

    const firstDay = week[0];
    if (firstDay) {
      const m = Number(firstDay.date.slice(5, 7)) - 1;
      if (m !== lastMonth && x - lastLabelX >= 38 && x < CANVAS_WIDTH - 135) {
        monthLabels.push(
          `<text x="${x}" y="${HEATMAP_Y - 7}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="9.5" letter-spacing="0.06em" fill="${theme.inkMuted}">${MONTHS[m]}</text>`,
        );
        lastLabelX = x;
        lastMonth = m;
      } else if (m !== lastMonth) {
        lastMonth = m;
      }
    }

    for (const day of week) {
      const y = Number((HEATMAP_Y + day.weekday * (rowCell + rowGap)).toFixed(2));
      const lvl = heatLevel(day.count, stats.bestDayCount);
      const fill = theme.heatRamp[lvl];
      // Diagonal wave cascade from top-left to bottom-right
      const delayMs = 60 + c * 15 + day.weekday * 26;
      const cls = lvl >= 2 ? "hm-cell hm-hot" : "hm-cell";
      const title = `${day.date}: ${day.count} contribution${day.count === 1 ? "" : "s"}`;
      rects.push(
        `<rect class="${cls}" style="animation-delay:${delayMs}ms" x="${x}" y="${y}" width="${cell}" height="${rowCell}" rx="2.5" fill="${fill}"><title>${escapeXml(title)}</title></rect>`,
      );
    }
  }

  // Animated horizontal sweeping language distribution bar
  const langSegments: string[] = [];
  const segGap = 2;
  const usableW = INNER_W - Math.max(0, stats.languages.length - 1) * segGap;
  let cursorX = PAD_X;

  stats.languages.forEach((lang, idx) => {
    const isLast = idx === stats.languages.length - 1;
    const rawW = isLast
      ? PAD_X + INNER_W - cursorX
      : Math.max(4, Number(((lang.percent / 100) * usableW).toFixed(2)));
    const w = Math.max(0, rawW);
    const delayMs = 300 + idx * 85;
    langSegments.push(
      `<rect class="gx" style="animation-delay:${delayMs}ms" x="${cursorX.toFixed(2)}" y="${LANG_BAR_Y}" width="${w.toFixed(2)}" height="${LANG_BAR_H}" rx="2" fill="${lang.color}"><title>${escapeXml(`${lang.name}: ${lang.percent.toFixed(1)}%`)}</title></rect>`,
    );
    cursorX += w + segGap;
  });

  const css = `
    @media (prefers-reduced-motion: no-preference) {
      @keyframes cellWave {
        0% { opacity: 0; transform: scale(0.25); }
        70% { opacity: 1; transform: scale(1.06); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes cellHot {
        0% { opacity: 0; transform: scale(0.15); }
        58% { opacity: 1; transform: scale(1.22); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes gx {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
      }
      .hm-cell {
        transform-box: fill-box;
        transform-origin: center;
        animation: cellWave 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .hm-hot {
        animation-name: cellHot;
        animation-duration: 0.56s;
      }
      .gx {
        transform-box: fill-box;
        transform-origin: 0 50%;
        animation: gx 0.58s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
    }
  `;

  const overlay = `
    <g aria-label="Contribution wall">
      ${monthLabels.join("")}
      ${rects.join("")}
    </g>
    <g aria-label="Language distribution">
      <rect x="${PAD_X}" y="${LANG_BAR_Y}" width="${INNER_W}" height="${LANG_BAR_H}" rx="3.5" fill="${theme.barTrack}" />
      ${langSegments.join("")}
    </g>
  `;

  return { css, overlay };
}
