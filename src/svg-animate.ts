export interface SvgInjection {
  css?: string;
  overlay?: string;
}

/**
 * Injects a <style> block right after the opening <svg ...> tag, and optional
 * native SVG vector overlays right before </svg>.
 * Wrap motion rules in `@media (prefers-reduced-motion: no-preference)` so users
 * with reduced motion immediately see the complete crisp final state.
 */
export function enhanceSvg(svg: string, injection: SvgInjection): string {
  let out = svg;

  if (injection.css && injection.css.trim().length > 0) {
    const styleTag = `<style><![CDATA[\n${injection.css.trim()}\n]]></style>`;
    out = out.replace(/(<svg\b[^>]*>)/, `$1${styleTag}`);
  }

  if (injection.overlay && injection.overlay.trim().length > 0) {
    out = out.replace(/<\/svg>\s*$/, `${injection.overlay}\n</svg>`);
  }

  return out;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
