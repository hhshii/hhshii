import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import satori from "satori";
import { FooterCard, FOOTER_HEIGHT } from "./components/FooterCard.js";
import {
  GitHubStatsCard,
  GITHUB_CARD_HEIGHT,
  buildGitHubOverlay,
} from "./components/GitHubStatsCard.js";
import { HeroCard, HERO_HEIGHT, buildHeroOverlay } from "./components/HeroCard.js";
import {
  ProjectTile,
  PROJECT_FULL_HEIGHT,
  PROJECT_HALF_HEIGHT,
} from "./components/ProjectTile.js";
import { SectionHeader, SECTION_HEADER_HEIGHT } from "./components/SectionHeader.js";
import { SkillsCard, SKILLS_CARD_HEIGHT } from "./components/SkillsCard.js";
import {
  TimelineCard,
  buildTimelineOverlay,
  getTimelineHeight,
} from "./components/TimelineCard.js";
import { loadFonts } from "./fonts.js";
import { fetchGitHubStats } from "./github.js";
import { generateReadme } from "./readme.js";
import { enhanceSvg, type SvgInjection } from "./svg-animate.js";
import { CANVAS_WIDTH, HALF_WIDTH, THEMES, type ThemeMode } from "./theme.js";
import type { ContentConfig } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");

async function renderCard(
  element: React.ReactElement,
  width: number,
  height: number,
  injection?: SvgInjection,
): Promise<string> {
  const fonts = await loadFonts();
  const rawSvg = await satori(element, {
    width,
    height,
    fonts,
  });
  return injection ? enhanceSvg(rawSvg, injection) : rawSvg;
}

async function main() {
  const contentRaw = await readFile(path.join(ROOT_DIR, "content.json"), "utf8");
  const content = JSON.parse(contentRaw) as ContentConfig;

  console.log(`Fetching GitHub stats for @${content.profile.username}...`);
  const stats = await fetchGitHubStats(content.profile.username, ROOT_DIR);

  await mkdir(ASSETS_DIR, { recursive: true });

  const modes: ThemeMode[] = ["dark", "light"];
  const generatedFiles: string[] = [];

  // Determine left/right placement for half-width project tiles
  const halfSides = new Map<string, "left" | "right">();
  let halfParity = 0;
  for (const project of content.projects) {
    if (project.layout === "half") {
      halfSides.set(project.id, halfParity % 2 === 0 ? "left" : "right");
      halfParity += 1;
    } else {
      halfParity = 0;
    }
  }

  const fonts = await loadFonts();

  for (const mode of modes) {
    const theme = THEMES[mode];

    const tasks: Array<{ name: string; render: () => Promise<string> }> = [
      {
        name: `hero-${mode}.svg`,
        render: async () =>
          renderCard(
            React.createElement(HeroCard, { profile: content.profile, stats, theme }),
            CANVAS_WIDTH,
            HERO_HEIGHT,
            await buildHeroOverlay(content.profile, theme, fonts),
          ),
      },
      {
        name: `github-${mode}.svg`,
        render: () =>
          renderCard(
            React.createElement(GitHubStatsCard, { stats, theme }),
            CANVAS_WIDTH,
            GITHUB_CARD_HEIGHT,
            buildGitHubOverlay(stats, theme),
          ),
      },
      {
        name: `projects-header-${mode}.svg`,
        render: () =>
          renderCard(
            React.createElement(SectionHeader, {
              index: "02",
              title: "SELECTED WORK",
              meta: `${content.projects.length} FEATURED`,
              theme,
            }),
            CANVAS_WIDTH,
            SECTION_HEADER_HEIGHT,
          ),
      },
      ...content.projects.map((project) => {
        const isHalf = project.layout === "half";
        const liveMeta = stats.repos[project.repo.toLowerCase()];
        return {
          name: `project-${project.id}-${mode}.svg`,
          render: () =>
            renderCard(
              React.createElement(ProjectTile, {
                project,
                liveMeta,
                theme,
                halfSide: halfSides.get(project.id),
              }),
              isHalf ? HALF_WIDTH : CANVAS_WIDTH,
              isHalf ? PROJECT_HALF_HEIGHT : PROJECT_FULL_HEIGHT,
            ),
        };
      }),
      {
        name: `skills-${mode}.svg`,
        render: () =>
          renderCard(
            React.createElement(SkillsCard, { skills: content.skills, theme }),
            CANVAS_WIDTH,
            SKILLS_CARD_HEIGHT,
          ),
      },
      {
        name: `timeline-${mode}.svg`,
        render: () =>
          renderCard(
            React.createElement(TimelineCard, { entries: content.timeline, theme }),
            CANVAS_WIDTH,
            getTimelineHeight(content.timeline.length),
            buildTimelineOverlay(content.timeline.length, theme),
          ),
      },
      {
        name: `footer-${mode}.svg`,
        render: () =>
          renderCard(
            React.createElement(FooterCard, { content, stats, theme }),
            CANVAS_WIDTH,
            FOOTER_HEIGHT,
          ),
      },
    ];

    const outputs = await Promise.all(
      tasks.map(async (t) => ({ name: t.name, svg: await t.render() })),
    );

    for (const out of outputs) {
      await writeFile(path.join(ASSETS_DIR, out.name), out.svg, "utf8");
      generatedFiles.push(out.name);
    }
  }

  const readme = generateReadme(content, stats);
  await writeFile(path.join(ROOT_DIR, "README.md"), readme, "utf8");

  console.log(`Generated ${generatedFiles.length} SVG assets and updated README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
