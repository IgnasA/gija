import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Same approach as the eval harness (evals/src/graders.ts) and examples/*/render.tsx:
// static markup + the real tokens and component CSS, no bundler, no network.
const root = fileURLToPath(new URL("../../../", import.meta.url));
const css = readFileSync(`${root}packages/tokens/dist/tokens.css`, "utf8") + readFileSync(`${root}packages/ui/src/styles.css`, "utf8");

// Bundle Inter (the first family in --gija-font-family-base) so text renders with real weights
// everywhere; without it Linux CI falls back to a single-weight system font and hides weight regressions.
// An @font-face named "Inter" also wins over a locally installed Inter, so every machine uses this file.
const interWoff2 = readFileSync(`${root}node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2`).toString("base64");
const fontCss = `@font-face { font-family: Inter; font-style: normal; font-weight: 100 900; font-display: block; src: url(data:font/woff2;base64,${interWoff2}) format("woff2"); }`;

const harnessCss = `
  ${fontCss}
  html, body { margin: 0; background: var(--gija-color-bg-canvas); }
  #root { display: inline-block; padding: 16px; box-sizing: border-box; min-width: 1px; }
  #root.fill { display: block; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
`;

/** A local, deterministic placeholder photo (SVG data URI), so ItemCard snapshots never hit the network. */
export function placeholder(label: string, fill = "#C9C3B8") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="300" height="400" fill="${fill}"/><circle cx="150" cy="170" r="70" fill="#ffffff" fill-opacity="0.45"/><rect x="60" y="280" width="180" height="24" rx="12" fill="#ffffff" fill-opacity="0.45"/><title>${label}</title></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export interface MountOptions {
  /** Width of the content box; omit to shrink-wrap the content. */
  width?: number;
}

/** Render `node` into the page and return the locator to screenshot. */
export async function mount(page: Page, node: ReactNode, { width }: MountOptions = {}) {
  // Any request leaving the page is a bug in the fixture: fail loudly instead of rendering something flaky.
  await page.route("**/*", (route) => route.abort());
  const style = width ? ` style="width:${width}px"` : "";
  const cls = width ? ` class="fill"` : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}${harnessCss}</style></head><body><div id="root"${cls}${style}>${renderToStaticMarkup(node)}</div></body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  // Lazy images and fonts must be settled before the screenshot.
  await page.evaluate(async () => {
    const imgs = Array.from(document.images);
    imgs.forEach((img) => (img.loading = "eager"));
    await Promise.all(imgs.map((img) => (img.complete ? img.decode().catch(() => {}) : new Promise((r) => (img.onload = img.onerror = r)))));
    await document.fonts.ready;
  });
  return page.locator("#root");
}
