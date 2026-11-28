/**
 * Generates docs/ from code + meta. With --check, fails if the committed docs are stale,
 * so CI catches docs that no longer match the code.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildManifest, componentMarkdown, llmsFullTxt, llmsTxt, repoRoot, tokensMarkdown } from "./index.ts";

const check = process.argv.includes("--check");
const outDir = join(repoRoot, "docs");
const manifest = buildManifest();

const files: Record<string, string> = {
  "llms.txt": llmsTxt(manifest),
  "llms-full.txt": llmsFullTxt(manifest),
  "tokens.md": `# Tokens\n\n${tokensMarkdown(manifest)}\n`,
  "manifest.json": JSON.stringify(manifest, null, 2) + "\n",
  ...Object.fromEntries(manifest.components.map((c) => [`components/${c.name}.md`, componentMarkdown(c)])),
};

const stale: string[] = [];
for (const [rel, content] of Object.entries(files)) {
  const path = join(outDir, rel);
  if (check) {
    if (!existsSync(path) || readFileSync(path, "utf8") !== content) stale.push(rel);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
}

if (check) {
  if (stale.length) {
    console.error(`Docs are out of date with the code:\n${stale.map((s) => `  - docs/${s}`).join("\n")}\nRun: npm run docs:build`);
    process.exit(1);
  }
  console.log(`Docs match code (source hash ${manifest.sourceHash}).`);
} else {
  console.log(`Wrote ${Object.keys(files).length} files to docs/ (source hash ${manifest.sourceHash}).`);
}
