// Builds showcase/dist/replay.html: a step-through replay of one real eval session
// (v1 baseline, seller-header, MCP condition, trial 1). Tool outputs are recomputed by running the
// MCP tools from the exact commit the run used, and the agent's final code is rendered with that commit's design.
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
// The committed v1 baseline holds the recorded session; pass another results.json to replay a different run.
const results = process.argv[2] ?? join(root, "evals/baselines/v1-baseline.json");
const REF = "eaac224"; // docs sourceHash b0ad5f6f7d04, the hash recorded in the v1 run
const v1 = join(here, ".gen", "v1");
const sh = (cmd: string, cwd = root) => execSync(cmd, { cwd, stdio: ["ignore", "pipe", "inherit"] }).toString();

// 1. Extract the v1 tree with its own @gija/* packages and the shared third-party deps.
rmSync(v1, { recursive: true, force: true });
mkdirSync(join(v1, "node_modules", "@gija"), { recursive: true });
sh(`git archive ${REF} | tar -x -C ${v1}`);
for (const n of readdirSync(join(root, "node_modules"))) if (n !== "@gija") symlinkSync(join(root, "node_modules", n), join(v1, "node_modules", n));
for (const p of readdirSync(join(v1, "packages"))) {
  const name = JSON.parse(readFileSync(join(v1, "packages", p, "package.json"), "utf8")).name.split("/")[1];
  symlinkSync(join(v1, "packages", p), join(v1, "node_modules", "@gija", name));
}
sh("npx tsx packages/tokens/src/build.ts", v1);
const hash = JSON.parse(readFileSync(join(v1, "docs/manifest.json"), "utf8")).sourceHash;

// 2. Recompute every tool output with the v1 MCP tools.
writeFileSync(join(v1, "recompute.ts"), readFileSync(join(here, "replay/recompute.ts"), "utf8"));
const out = join(here, ".gen", "replay.json");
sh(`npx tsx recompute.ts ${results} ${out}`, v1);
const replay = JSON.parse(readFileSync(out, "utf8"));
if (replay.run.docsSourceHash !== hash) throw new Error(`docs hash mismatch: run ${replay.run.docsSourceHash}, ${REF} ${hash}`);

// 3. The agent's last validated code, as a module to render. Only the photo URL changes.
const finalCode: string = replay.calls.filter((c: any) => c.name === "validate_code").at(-1).input.code;
const avatar = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" fill="#D9D6D0"/><circle cx="36" cy="28" r="13" fill="#A9A49B"/><path d="M12 72c2-16 12-24 24-24s22 8 24 24z" fill="#A9A49B"/></svg>')}`;
writeFileSync(join(here, ".gen", "AgentCode.tsx"), finalCode.replace("/images/item-1.jpg", avatar));

const bundle = await build({
  entryPoints: [join(here, "replay/main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", jsx: "automatic", target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "@gija/ui": join(v1, "packages/ui/src/index.ts") },
});
const js = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const gijaCss = existsSync(join(v1, "packages/tokens/dist/tokens.css")) ? readFileSync(join(v1, "packages/tokens/dist/tokens.css"), "utf8") : "";
const css = [gijaCss, readFileSync(join(v1, "packages/ui/src/styles.css"), "utf8"), readFileSync(join(here, "replay/page.css"), "utf8")].join("\n");
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gija agent replay</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap">
<style>${css}</style></head>
<body><div id="root"></div><script>${js}</script></body></html>`;
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist/replay.html"), html);
console.log(`showcase/dist/replay.html ${(html.length / 1024).toFixed(0)} KB, docs hash ${hash}`);
