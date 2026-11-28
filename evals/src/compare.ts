/**
 * Compare two runs: did the change (new docs, a new tool, a new model) actually help?
 *   npm run eval:compare -- <baselineRunId> [candidateRunId|latest]
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { GRADERS, summarise } from "./report.ts";
import type { RunFile } from "./types.ts";

const resultsDir = fileURLToPath(new URL("../results", import.meta.url));
const resolveId = (id: string) => (id === "latest" ? readFileSync(join(resultsDir, "latest.txt"), "utf8").trim() : id);
/** Accepts a run id, "latest", or a path to a results.json file (e.g. a committed baseline). */
const load = (id: string): RunFile =>
  JSON.parse(readFileSync(id.endsWith(".json") && existsSync(id) ? id : join(resultsDir, resolveId(id), "results.json"), "utf8"));

const [a, b = "latest"] = process.argv.slice(2);
if (!a) {
  console.error("Usage: npm run eval:compare -- <baseline runId|results.json> [candidate runId|latest]");
  process.exit(2);
}
const base = load(a);
const cand = load(b);
const sa = summarise(base);
const sb = summarise(cand);

const fmt = (x: number) => (Number.isNaN(x) ? "–" : `${Math.round(x * 100)}%`);
const delta = (x: number, y: number) => {
  if (Number.isNaN(x) || Number.isNaN(y)) return "";
  const d = Math.round((y - x) * 100);
  return d === 0 ? "±0" : d > 0 ? `+${d}` : `${d}`;
};

console.log(`## Compared with baseline\n`);
console.log(`- Baseline: \`${base.runId}\` ${base.label ?? ""} (docs ${base.docsSourceHash})`);
console.log(`- Candidate: \`${cand.runId}\` ${cand.label ?? ""} (docs ${cand.docsSourceHash})\n`);
const metrics = ["passRate", "overall", ...GRADERS];
console.log(`| Condition | ${metrics.join(" | ")} | Input tok | $/sample |`);
console.log(`| --- | ${metrics.map(() => "---").join(" | ")} | --- | --- |`);
for (const x of sb) {
  const y = sa.find((s) => s.condition === x.condition);
  if (!y) continue;
  const get = (s: typeof x, m: string) => (m === "passRate" ? s.passRate : m === "overall" ? s.overall : s.graders[m]);
  const cells = metrics.map((m) => `${fmt(get(x, m))} (${delta(get(y, m), get(x, m))})`);
  const cost = Number.isNaN(x.avgCost) ? "–" : `$${x.avgCost.toFixed(4)}${Number.isNaN(y.avgCost) ? "" : ` (${x.avgCost - y.avgCost >= 0 ? "+" : ""}${(((x.avgCost - y.avgCost) / y.avgCost) * 100).toFixed(0)}%)`}`;
  console.log(`| ${x.condition} | ${cells.join(" | ")} | ${Math.round(x.avgInputTokens)} (${Math.round(x.avgInputTokens - y.avgInputTokens)}) | ${cost} |`);
}
const n = Math.min(...sb.map((s) => s.n));
if (n < 3) console.log(`\nNote: ${n} sample(s) per condition. Differences under ~10 points are likely noise; rerun with --trials 3.`);
