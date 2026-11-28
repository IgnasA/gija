/**
 * Graders, cheapest and most deterministic first. Each returns a 0–1 score plus details
 * you can read when a number moves. The LLM judge is optional and never the only signal.
 */
import Anthropic from "@anthropic-ai/sdk";
import { build, type Plugin } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { runRules, lintScore, typecheck } from "@gija/lint";
import { toCss } from "@gija/tokens";
import type { GradeResult, Task } from "./types.ts";
import { currentDesign, designCss, type DesignVersion } from "./design.ts";
import { costOf } from "./pricing.ts";

const evalsDir = fileURLToPath(new URL("..", import.meta.url));
const tmpDir = join(evalsDir, ".virtual");
const require = createRequire(import.meta.url);

// ---------- deterministic ----------

/**
 * Pass/fail, like CI. Partial credit by error count would mislead: tsc reports only the first
 * bad prop per JSX element, so "2 errors" can hide ten hallucinated props.
 */
export function gradeTypecheck(code: string): GradeResult {
  const errors = typecheck(code);
  return { score: errors.length ? 0 : 1, details: errors };
}

export function gradeLint(code: string): GradeResult {
  const violations = runRules(code);
  const { score, errors, warnings } = lintScore(violations);
  return { score, details: { errors, warnings, violations } };
}

/** Which @gija/ui components appear as JSX tags. */
export function usedComponents(code: string): Set<string> {
  const sf = ts.createSourceFile("x.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const used = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(sf);
      if (/^[A-Z]/.test(tag)) used.add(tag);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return used;
}

export function gradeRequirements(task: Task, code: string, html: string | null): GradeResult {
  const used = usedComponents(code);
  const missingComponents = task.expect.components.filter((c) => !used.has(c));
  const plain = (html ?? "").replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").toLowerCase();
  const missingText = html === null ? task.expect.text : task.expect.text.filter((t) => !plain.includes(t.toLowerCase()));
  const total = task.expect.components.length + task.expect.text.length;
  return { score: (total - missingComponents.length - missingText.length) / total, details: { missingComponents, missingText, used: [...used] } };
}

// ---------- render ----------

let renderCounter = 0;
/** Points `@gija/ui` / `@gija/tokens` imports at a specific design version's sources. */
const designPlugin = (d: DesignVersion): Plugin => ({
  name: "gija-design-version",
  setup(b) {
    b.onResolve({ filter: /^@gija\/(ui|tokens)$/ }, (args) => ({ path: join(d.packagesDir, args.path.split("/")[1], "src", "index.ts") }));
  },
});

export async function renderToHtml(code: string, design: DesignVersion = currentDesign): Promise<{ html: string | null; error?: string }> {
  mkdirSync(tmpDir, { recursive: true });
  const outFile = join(tmpDir, `render-${process.pid}-${renderCounter++}.mjs`);
  try {
    const result = await build({
      stdin: { contents: code, loader: "tsx", resolveDir: evalsDir, sourcefile: "Generated.tsx" },
      bundle: true,
      format: "esm",
      platform: "node",
      jsx: "automatic",
      write: false,
      logLevel: "silent",
      loader: { ".css": "empty" },
      // React must be the same instance react-dom/server uses.
      external: ["react", "react-dom", "react/jsx-runtime"],
      plugins: [designPlugin(design)],
    });
    writeFileSync(outFile, result.outputFiles[0].text);
    const mod = await import(pathToFileURL(outFile).href);
    const Component = mod.default as ComponentType | undefined;
    if (typeof Component !== "function") return { html: null, error: "Module has no default-exported component" };
    return { html: renderToStaticMarkup(createElement(Component)) };
  } catch (e) {
    return { html: null, error: e instanceof Error ? e.message.split("\n").slice(0, 6).join("\n") : String(e) };
  } finally {
    rmSync(outFile, { force: true });
  }
}

export function gradeRender(r: { html: string | null; error?: string }): GradeResult {
  if (r.error) return { score: 0, details: r.error };
  // An empty render usually means a wrong prop (e.g. <Modal isOpen> instead of open), not success.
  if (!r.html?.trim()) return { score: 0, details: "rendered nothing" };
  return { score: 1, details: `rendered ${r.html.length} chars` };
}

// ---------- accessibility ----------

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const IMPACT_COST: Record<string, number> = { critical: 0.25, serious: 0.15, moderate: 0.05, minor: 0.02 };

/**
 * Structural a11y via axe-core in jsdom. jsdom can't compute layout, so colour contrast is
 * checked at the token level instead (see README) and page-level rules are off for fragments.
 */
export async function gradeA11y(html: string | null): Promise<GradeResult> {
  if (!html?.trim()) return { score: 0, details: "not rendered" };
  // Plain wrapper, not <main>: an agent that renders its own <main> shouldn't be penalised for nesting.
  const dom = new JSDOM(`<!doctype html><html lang="en"><head><title>eval</title></head><body><div id="root">${html}</div></body></html>`, {
    runScripts: "outside-only",
    // axe probes canvas APIs jsdom doesn't implement; those warnings are noise here.
    virtualConsole: new VirtualConsole(),
  });
  dom.window.eval(axeSource);
  const axe = (dom.window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; help: string; nodes: unknown[] }[] }> } }).axe;
  const res = await axe.run(dom.window.document, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false }, "page-has-heading-one": { enabled: false }, "landmark-one-main": { enabled: false } },
  });
  dom.window.close();
  const cost = res.violations.reduce((s, v) => s + (IMPACT_COST[v.impact] ?? 0.05) * Math.min(v.nodes.length, 3), 0);
  return {
    score: Math.max(0, 1 - cost),
    details: res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, count: v.nodes.length })),
  };
}

// ---------- visual (optional: Playwright + LLM judge) ----------

const placeholderSvg = (n: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="100%" height="100%" fill="#D9D6D0"/><text x="50%" y="50%" font-family="sans-serif" font-size="20" fill="#6E6A63" text-anchor="middle">${n}</text></svg>`;

export function pageHtml(html: string, css = toCss() + readFileSync(join(evalsDir, "..", "packages", "ui", "src", "styles.css"), "utf8")) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css} body{margin:0;padding:24px;background:var(--gija-color-bg-canvas)}</style></head><body>${html}</body></html>`;
}

export async function screenshot(html: string, outPath: string, design?: DesignVersion): Promise<boolean> {
  const css = design ? await designCss(design) : undefined;
  let chromium: typeof import("playwright").chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    return false;
  }
  // Playwright's bundled Chromium if installed, else a system Chrome.
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" })).catch(() => null);
  if (!browser) return false;
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
    // Serve the page from a fake origin so relative image paths resolve, and answer every
    // image request with a neutral placeholder: deterministic, offline screenshots.
    await page.route("http://gija.local/**", (route) => {
      const url = route.request().url();
      if (/\.(jpe?g|png|webp|gif|svg)(\?|$)/i.test(url))
        return route.fulfill({ contentType: "image/svg+xml", body: placeholderSvg(url.split("/").pop() ?? "") });
      return route.fulfill({ contentType: "text/html", body: pageHtml(html, css) });
    });
    await page.route(/^https?:\/\/(?!gija\.local)/, (route) => route.fulfill({ contentType: "image/svg+xml", body: placeholderSvg("external") }));
    await page.goto("http://gija.local/", { waitUntil: "networkidle" });
    await page.screenshot({ path: outPath, fullPage: true });
    return true;
  } finally {
    await browser.close();
  }
}

const JUDGE_CRITERIA = ["hierarchy", "spacing", "consistency", "task_fit"] as const;

export async function gradeVisual(anthropic: Anthropic, model: string, task: Task, pngPath: string): Promise<GradeResult> {
  const image = readFileSync(pngPath).toString("base64");
  const res = await anthropic.messages.create({
    model,
    max_tokens: 1000,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/png", data: image } },
          {
            type: "text",
            text: `You are a strict senior product designer reviewing a UI built for this request:\n"${task.prompt}"\n\nTask-specific criteria:\n${task.rubric.map((r) => `- ${r}`).join("\n")}\n\nScore 1–5 on each of: hierarchy, spacing, consistency, task_fit (5 = would ship, 3 = needs a design pass, 1 = broken). Grey boxes are image placeholders; ignore image content.\nReply with only JSON: {"hierarchy":n,"spacing":n,"consistency":n,"task_fit":n,"notes":"one sentence"}`,
          },
        ],
      },
    ],
  });
  const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  const mean = JUDGE_CRITERIA.reduce((s, k) => s + Number(json[k]), 0) / JUDGE_CRITERIA.length;
  return { score: (mean - 1) / 4, details: json, costUsd: costOf(model, res.usage) };
}

// ---------- overall ----------

export const WEIGHTS: Record<string, number> = { typecheck: 0.2, lint: 0.3, render: 0.1, a11y: 0.15, requirements: 0.25, visual: 0.25 };

export function overall(grades: Record<string, GradeResult>) {
  const keys = Object.keys(grades).filter((k) => k in WEIGHTS);
  const total = keys.reduce((s, k) => s + WEIGHTS[k], 0);
  return keys.reduce((s, k) => s + grades[k].score * WEIGHTS[k], 0) / total;
}
