import React from "react";
import { CANVAS_WIDTH, type ThemeTokens } from "../theme.js";
import type { SkillGroupConfig } from "../types.js";

export const SKILLS_CARD_HEIGHT = 258;

interface SkillsCardProps {
  skills: SkillGroupConfig[];
  theme: ThemeTokens;
}

export function SkillsCard({ skills, theme }: SkillsCardProps) {
  const row1 = skills.slice(0, 2);
  const row2 = skills.slice(2, 4);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: CANVAS_WIDTH,
        height: SKILLS_CARD_HEIGHT,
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
          <span style={{ color: theme.accentMono, fontWeight: 500 }}>03</span>
          <span style={{ color: theme.inkSubtle }}>/</span>
          <span>STACK &amp; CAPABILITIES</span>
        </div>

        <span
          style={{
            fontFamily: "Geist Mono",
            fontSize: 10.5,
            letterSpacing: "0.06em",
            color: theme.inkMuted,
          }}
        >
          {skills.length} DOMAINS
        </span>
      </div>

      {/* 2x2 architectural grid */}
      {[row1, row2].map((row, rowIdx) => (
        <div
          key={rowIdx}
          style={{
            display: "flex",
            flexDirection: "row",
            flexGrow: 1,
            borderTop: rowIdx > 0 ? `1px solid ${theme.divider}` : "none",
          }}
        >
          {row.map((group, colIdx) => (
            <div
              key={group.category}
              style={{
                display: "flex",
                flexDirection: "column",
                width: CANVAS_WIDTH / 2,
                paddingTop: 14,
                paddingBottom: 14,
                paddingLeft: 24,
                paddingRight: 20,
                borderLeft: colIdx > 0 ? `1px solid ${theme.divider}` : "none",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontFamily: "Geist Mono",
                  fontSize: 10,
                  fontWeight: 500,
                  letterSpacing: "0.09em",
                  color: theme.inkMuted,
                  marginBottom: 10,
                }}
              >
                {group.category}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 6,
                }}
              >
                {group.items.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      height: 23,
                      paddingLeft: 9,
                      paddingRight: 9,
                      borderRadius: 5,
                      backgroundColor: theme.tagBg,
                      border: `1px solid ${theme.tagBorder}`,
                      fontFamily: "Geist Mono",
                      fontSize: 10.5,
                      color: theme.tagText,
                    }}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
