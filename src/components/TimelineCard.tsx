import React from "react";
import { CANVAS_WIDTH, type ThemeTokens } from "../theme.js";
import type { TimelineEntryConfig } from "../types.js";

const HEADER_H = 38;
const TOP_PAD = 14;
const BOTTOM_PAD = 14;
const ROW_H = 38;

export function getTimelineHeight(count: number): number {
  return HEADER_H + TOP_PAD + BOTTOM_PAD + count * ROW_H;
}

interface TimelineCardProps {
  entries: TimelineEntryConfig[];
  theme: ThemeTokens;
}

export function TimelineCard({ entries, theme }: TimelineCardProps) {
  const height = getTimelineHeight(entries.length);
  const firstYear = entries[entries.length - 1]?.date.slice(0, 4) ?? "2015";
  const lastYear = entries[0]?.date.slice(0, 4) ?? "2026";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: CANVAS_WIDTH,
        height,
        backgroundColor: theme.cardBg,
        border: `1px solid ${theme.cardBorder}`,
        borderRadius: 10,
        fontFamily: "Geist",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: HEADER_H,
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
          <span style={{ color: theme.accentMono, fontWeight: 500 }}>04</span>
          <span style={{ color: theme.inkSubtle }}>/</span>
          <span>TIMELINE</span>
        </div>

        <span
          style={{
            fontFamily: "Geist Mono",
            fontSize: 10.5,
            letterSpacing: "0.06em",
            color: theme.inkMuted,
          }}
        >
          {firstYear} — {lastYear}
        </span>
      </div>

      {/* Rows */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          paddingTop: TOP_PAD,
          paddingBottom: BOTTOM_PAD,
          paddingLeft: 24,
          paddingRight: 24,
        }}
      >
        {entries.map((entry, idx) => (
          <div
            key={`${entry.date}-${entry.title}`}
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              height: ROW_H,
            }}
          >
            {/* Date */}
            <div
              style={{
                display: "flex",
                width: 70,
                fontFamily: "Geist Mono",
                fontSize: 11,
                color: idx === 0 ? theme.inkPrimary : theme.inkMuted,
                fontWeight: idx === 0 ? 500 : 400,
              }}
            >
              {entry.date}
            </div>

            {/* Rail spacer (actual vertical rail + animated dots drawn in SVG overlay at x = 24 + 70 + 14 = 108) */}
            <div style={{ display: "flex", width: 28 }} />

            {/* Content */}
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "baseline",
                gap: 10,
                flexGrow: 1,
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  fontSize: 13.5,
                  fontWeight: 600,
                  letterSpacing: "-0.015em",
                  color: theme.inkPrimary,
                  whiteSpace: "nowrap",
                }}
              >
                {entry.title}
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  color: theme.inkMuted,
                  whiteSpace: "nowrap",
                }}
              >
                {entry.detail}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function buildTimelineOverlay(count: number, theme: ThemeTokens): {
  css: string;
  overlay: string;
} {
  const railX = 24 + 70 + 14; // 108
  const firstY = HEADER_H + TOP_PAD + ROW_H / 2;
  const lastY = HEADER_H + TOP_PAD + (count - 1) * ROW_H + ROW_H / 2;

  const dots: string[] = [];
  for (let i = 0; i < count; i++) {
    const cy = firstY + i * ROW_H;
    const delay = 160 + i * 105;
    if (i === 0) {
      dots.push(
        `<circle class="tl-pulse" cx="${railX}" cy="${cy}" r="4.2" fill="${theme.inkPrimary}" opacity="0.28" />`,
      );
      dots.push(
        `<circle class="tl-dot" style="animation-delay:${delay}ms" cx="${railX}" cy="${cy}" r="3.8" fill="${theme.inkPrimary}" />`,
      );
    } else {
      dots.push(
        `<circle class="tl-dot" style="animation-delay:${delay}ms" cx="${railX}" cy="${cy}" r="3.2" fill="${theme.cardBg}" stroke="${theme.inkSubtle}" stroke-width="1.5" />`,
      );
    }
  }

  const css = `
    @media (prefers-reduced-motion: no-preference) {
      @keyframes railDraw {
        from { transform: scaleY(0); }
        to { transform: scaleY(1); }
      }
      @keyframes dotPop {
        from { opacity: 0; transform: scale(0); }
        to { opacity: 1; transform: scale(1); }
      }
      @keyframes tlPulse {
        0%, 100% { opacity: 0.3; transform: scale(1); }
        50% { opacity: 0.04; transform: scale(2.2); }
      }
      .tl-rail {
        transform-box: fill-box;
        transform-origin: 50% 0%;
        animation: railDraw 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
      }
      .tl-dot {
        transform-box: fill-box;
        transform-origin: center;
        animation: dotPop 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .tl-pulse {
        transform-box: fill-box;
        transform-origin: center;
        animation: tlPulse 2.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
    }
  `;

  const overlay = `
    <g aria-hidden="true">
      <line class="tl-rail" x1="${railX}" y1="${firstY}" x2="${railX}" y2="${lastY}" stroke="${theme.divider}" stroke-width="1.2" />
      ${dots.join("")}
    </g>
  `;

  return { css, overlay };
}
