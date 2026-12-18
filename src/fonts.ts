import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import type { Font } from "satori";

const require = createRequire(import.meta.url);

let cachedFonts: Font[] | null = null;

export async function loadFonts(): Promise<Font[]> {
  if (cachedFonts) return cachedFonts;

  const load = async (specifier: string) => {
    const resolved = require.resolve(specifier);
    return readFile(resolved);
  };

  const [
    sans400,
    sans500,
    sans600,
    sans700,
    mono400,
    mono500,
    mono600,
  ] = await Promise.all([
    load("@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff"),
    load("@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff"),
    load("@fontsource/geist-sans/files/geist-sans-latin-600-normal.woff"),
    load("@fontsource/geist-sans/files/geist-sans-latin-700-normal.woff"),
    load("@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff"),
    load("@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff"),
    load("@fontsource/geist-mono/files/geist-mono-latin-600-normal.woff"),
  ]);

  cachedFonts = [
    { name: "Geist", data: sans400, weight: 400, style: "normal" },
    { name: "Geist", data: sans500, weight: 500, style: "normal" },
    { name: "Geist", data: sans600, weight: 600, style: "normal" },
    { name: "Geist", data: sans700, weight: 700, style: "normal" },
    { name: "Geist Mono", data: mono400, weight: 400, style: "normal" },
    { name: "Geist Mono", data: mono500, weight: 500, style: "normal" },
    { name: "Geist Mono", data: mono600, weight: 600, style: "normal" },
  ];

  return cachedFonts;
}
