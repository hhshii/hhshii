import React from "react";
import { CANVAS_WIDTH, type ThemeTokens } from "../theme.js";

export const SECTION_HEADER_HEIGHT = 34;

interface SectionHeaderProps {
  index: string;
  title: string;
  meta: string;
  theme: ThemeTokens;
}

export function SectionHeader({ index, title, meta, theme }: SectionHeaderProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        width: CANVAS_WIDTH,
        height: SECTION_HEADER_HEIGHT,
        paddingTop: 6,
        paddingBottom: 6,
        gap: 12,
        fontFamily: "Geist Mono",
        fontSize: 11,
        letterSpacing: "0.09em",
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
        <span style={{ color: theme.accentMono, fontWeight: 500 }}>{index}</span>
        <span style={{ color: theme.inkSubtle }}>/</span>
        <span style={{ color: theme.inkPrimary, fontWeight: 500 }}>{title}</span>
      </div>

      <div
        style={{
          display: "flex",
          flexGrow: 1,
          height: 1,
          backgroundColor: theme.divider,
        }}
      />

      <span style={{ color: theme.inkMuted, fontSize: 10.5 }}>{meta}</span>
    </div>
  );
}
