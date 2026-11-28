// Builds showcase/dist/index.html: one self-contained page rendering the real @gija/ui components.
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { validate, formatResult } from "../packages/lint/src/index.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

const manifest = JSON.parse(read("docs/manifest.json"));
const before = read("showcase/snippets/before.tsx");
const after = read("showcase/snippets/after.tsx");
mkdirSync(join(here, ".gen"), { recursive: true });
writeFileSync(
  join(here, ".gen/data.json"),
  JSON.stringify({
    version: manifest.version,
    components: manifest.components.map(({ name, summary, category, whenNotToUse, props }: any) => ({ name, summary, category, whenNotToUse, props })),
    tokens: manifest.tokens,
    snippets: { before, after, beforeResult: formatResult(validate(before)), afterResult: formatResult(validate(after)) },
  }),
);

const out = await build({
  entryPoints: [join(here, "src/main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", jsx: "automatic", target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const css = [read("packages/tokens/dist/tokens.css"), read("packages/ui/src/styles.css"), read("showcase/src/page.css")].join("\n");

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gija UI showcase</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400&display=swap">
<style>${css}</style></head>
<body><div id="root"></div><script>${js}</script></body></html>`;
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist/index.html"), html);
console.log(`showcase/dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
