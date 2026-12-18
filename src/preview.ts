import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ContentConfig } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");

function svgDataUri(svgContent: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svgContent, "utf8").toString("base64")}`;
}

async function loadModeUris(content: ContentConfig, mode: "dark" | "light") {
  const names = [
    "hero",
    "github",
    "projects-header",
    ...content.projects.map((p) => `project-${p.id}`),
    "skills",
    "timeline",
    "footer",
  ];
  const entries = await Promise.all(
    names.map(async (name) => {
      const svg = await readFile(path.join(ASSETS_DIR, `${name}-${mode}.svg`), "utf8");
      return [name, svgDataUri(svg)] as const;
    }),
  );
  return Object.fromEntries(entries);
}

function buildSectionHtml(content: ContentConfig, uris: Record<string, string>): string {
  const projectRows: string[] = [];
  let halfBuffer: string[] = [];

  const flushHalf = () => {
    if (halfBuffer.length > 0) {
      projectRows.push(`<div class="row-half">${halfBuffer.join("")}</div>`);
      halfBuffer = [];
    }
  };

  for (const p of content.projects) {
    const img = `<a class="tile-link ${p.layout === "half" ? "is-half" : "is-full"}" href="https://github.com/${p.repo}" target="_blank" rel="noreferrer"><img src="${uris[`project-${p.id}`]}" alt="${p.name}" /></a>`;
    if (p.layout === "half") {
      halfBuffer.push(img);
      if (halfBuffer.length === 2) flushHalf();
    } else {
      flushHalf();
      projectRows.push(img);
    }
  }
  flushHalf();

  return `
    <div class="block"><img src="${uris["hero"]}" alt="Hero" /></div>
    <div class="block"><img src="${uris["github"]}" alt="GitHub Activity" /></div>
    <div class="block projects-group">
      <img src="${uris["projects-header"]}" alt="Selected Work" />
      ${projectRows.join("\n      ")}
    </div>
    <div class="block"><img src="${uris["skills"]}" alt="Skills" /></div>
    <div class="block"><img src="${uris["timeline"]}" alt="Timeline" /></div>
    <div class="block footer-block"><img src="${uris["footer"]}" alt="Footer" /></div>
  `;
}

async function main() {
  const content = JSON.parse(
    await readFile(path.join(ROOT_DIR, "content.json"), "utf8"),
  ) as ContentConfig;

  const [darkUris, lightUris] = await Promise.all([
    loadModeUris(content, "dark"),
    loadModeUris(content, "light"),
  ]);

  const initialMode = process.env.PREVIEW_MODE === "light" ? "light" : "dark";

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>hhshii Profile Preview</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
    }
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .tabs {
      display: inline-flex;
      gap: 4px;
      padding: 3px;
      border-radius: var(--radius, 8px);
      background: var(--secondary, rgba(128, 128, 128, 0.14));
      border: 1px solid var(--border, rgba(128, 128, 128, 0.25));
    }
    .btn {
      appearance: none;
      border: 0;
      background: transparent;
      color: var(--muted-foreground, #8b949e);
      font-family: var(--font-mono, ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.04em;
      padding: 5px 10px;
      border-radius: calc(var(--radius, 8px) - 2px);
      cursor: pointer;
    }
    .btn.active {
      background: var(--card, #161b22);
      color: var(--foreground, #f0f6fc);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
    }
    .replay {
      border: 1px solid var(--border, rgba(128, 128, 128, 0.28));
      background: var(--card, transparent);
      color: var(--foreground, inherit);
    }
    .gh-canvas {
      border-radius: var(--radius, 10px);
      padding: 18px;
      border: 1px solid var(--border, rgba(128, 128, 128, 0.22));
      transition: background-color 180ms ease, border-color 180ms ease;
    }
    .gh-canvas.mode-dark {
      background-color: #0d1117;
      border-color: #30363d;
    }
    .gh-canvas.mode-light {
      background-color: #ffffff;
      border-color: #d0d7de;
    }
    .pane { display: none; }
    .pane.active { display: block; }
    .block {
      margin-bottom: 14px;
      line-height: 0;
    }
    .block:last-child {
      margin-bottom: 0;
    }
    .block img {
      display: block;
      width: 100%;
      height: auto;
    }
    .projects-group {
      margin-bottom: 4px;
    }
    .tile-link {
      display: block;
      line-height: 0;
      text-decoration: none;
    }
    .row-half {
      display: flex;
      width: 100%;
    }
    .row-half .tile-link.is-half {
      width: 50%;
    }
    .footer-block {
      margin-top: 6px;
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="tabs" role="tablist">
      <button class="btn ${initialMode === "dark" ? "active" : ""}" data-mode="dark" type="button">DARK · GITHUB #0D1117</button>
      <button class="btn ${initialMode === "light" ? "active" : ""}" data-mode="light" type="button">LIGHT · GITHUB #FFFFFF</button>
    </div>
    <button class="btn replay" id="replayBtn" type="button">REPLAY SVG ANIMATIONS</button>
  </div>

  <div class="gh-canvas mode-${initialMode}" id="canvas">
    <div class="pane ${initialMode === "dark" ? "active" : ""}" id="pane-dark">
      ${buildSectionHtml(content, darkUris)}
    </div>
    <div class="pane ${initialMode === "light" ? "active" : ""}" id="pane-light">
      ${buildSectionHtml(content, lightUris)}
    </div>
  </div>

  <script>
    const canvas = document.getElementById("canvas");
    const buttons = document.querySelectorAll("[data-mode]");
    let replaySeq = 0;
    const blobUrls = new WeakMap();
    function replayPane(paneEl) {
      replaySeq += 1;
      const suffix = new TextEncoder().encode("<!--r" + replaySeq + "-->");
      paneEl.querySelectorAll("img").forEach((img) => {
        const base = img.dataset.baseSrc || img.getAttribute("src");
        img.dataset.baseSrc = base;
        const prefix = "data:image/svg+xml;base64,";
        if (base && base.startsWith(prefix)) {
          const prevUrl = blobUrls.get(img);
          if (prevUrl) URL.revokeObjectURL(prevUrl);
          const bin = atob(base.slice(prefix.length));
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const blob = new Blob([bytes, suffix], { type: "image/svg+xml" });
          const nextUrl = URL.createObjectURL(blob);
          blobUrls.set(img, nextUrl);
          img.src = nextUrl;
        }
      });
    }
    function setMode(mode) {
      canvas.className = "gh-canvas mode-" + mode;
      const darkPane = document.getElementById("pane-dark");
      const lightPane = document.getElementById("pane-light");
      darkPane.classList.toggle("active", mode === "dark");
      lightPane.classList.toggle("active", mode === "light");
      buttons.forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
      replayPane(mode === "dark" ? darkPane : lightPane);
    }
    buttons.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
    document.getElementById("replayBtn").addEventListener("click", () => {
      const active = document.querySelector(".pane.active");
      if (active) replayPane(active);
    });
  </script>
</body>
</html>`;

  const outFile = process.env.PREVIEW_OUT || path.join(ROOT_DIR, "preview.html");
  await writeFile(outFile, html, "utf8");
  console.log(`Wrote ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
