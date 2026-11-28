/**
 * A/B a design change without regenerating anything:
 *   npm run eval:ab -- --run <runId|dir> --base <git-ref> [--head <git-ref>] [--focus "..."]
 * Every saved output of a previous run is rendered with both design versions, and the judge picks
 * the better screenshot (order randomised, or both orders with --both-orders).
 */
import Anthropic from "@anthropic-ai/sdk";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { currentDesign, designAtRef, type DesignVersion } from "./design.ts";
import { isFatalApiError } from "./errors.ts";
import { renderToHtml, screenshot } from "./graders.ts";
import { DEFAULT_FOCUS, combineOrders, judgePair, signTest, type PairJudgement, type Side, type Verdict } from "./pairwise.ts";
import type { RunFile, Task } from "./types.ts";

const HELP = `Usage: npm run eval:ab -- --run RUN --base REF [options]

  --run RUN          Run whose saved outputs to re-render (id under evals/results/ or a run directory)
  --base REF         Git ref for the "before" design (e.g. main~1, a commit SHA)
  --head REF         Git ref for the "after" design (default: the working tree)
  --focus TEXT       The one question the judge answers (default: overall quality)
  --tasks a,b        Only these tasks      --conditions a,b   Only these conditions
  --both-orders      Judge each pair twice (A/B and B/A); a win needs both to agree. ~2x cost, removes position bias
  --dry-run          Render and screenshot only: count changed pairs and estimate cost, no API calls
  --judge-model ID   Default: $EVAL_MODEL or claude-sonnet-5-5
  --label TEXT
`;

const { values: args } = parseArgs({
  options: {
    run: { type: "string" },
    base: { type: "string" },
    head: { type: "string" },
    focus: { type: "string", default: DEFAULT_FOCUS },
    tasks: { type: "string" },
    conditions: { type: "string" },
    "both-orders": { type: "boolean", default: false },
    "dry-run": { type: "boolean", default: false },
    "judge-model": { type: "string", default: process.env.EVAL_MODEL ?? "claude-sonnet-5-5" },
    label: { type: "string" },
    help: { type: "boolean", default: false },
  },
});
if (args.help || !args.run || !args.base) {
  console.log(HELP);
  process.exit(args.help ? 0 : 2);
}

const evalsDir = fileURLToPath(new URL("..", import.meta.url));
const runDir = existsSync(join(evalsDir, "results", args.run, "results.json")) ? join(evalsDir, "results", args.run) : args.run;
const source: RunFile = JSON.parse(readFileSync(join(runDir, "results.json"), "utf8"));
const tasks: Task[] = JSON.parse(readFileSync(join(evalsDir, "tasks", "tasks.json"), "utf8"));

const versions: Record<Side, DesignVersion> = { base: designAtRef(args.base), head: args.head ? designAtRef(args.head) : currentDesign };
const samples = source.samples.filter(
  (s) =>
    (!args.tasks || args.tasks.split(",").includes(s.task)) &&
    (!args.conditions || args.conditions.split(",").includes(s.condition)) &&
    existsSync(join(runDir, s.condition, `${s.task}.${s.trial}.tsx`)),
);

if (!args["dry-run"] && !process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY is not set (use --dry-run to only render).");
  process.exit(1);
}
const anthropic = args["dry-run"] ? (undefined as unknown as Anthropic) : new Anthropic();

const abId = `ab-${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}`;
const outDir = join(evalsDir, "results", abId);
mkdirSync(outDir, { recursive: true });
console.log(`A/B ${versions.base.label} → ${versions.head.label} on ${samples.length} outputs of ${source.runId} → ${outDir}`);
console.log(`Focus: ${args.focus}`);

type Outcome = Verdict | "identical" | "unrenderable" | "failed";
interface PairResult {
  task: string;
  condition: string;
  trial: number;
  outcome: Outcome;
  judgements: PairJudgement[];
  costUsd: number;
  /** Why the judge call failed (outcome "failed"); such pairs count neither way. */
  error?: string;
}
const results: PairResult[] = [];
let abortedReason: string | undefined;

for (const s of samples) {
  if (abortedReason) break;
  const task = tasks.find((t) => t.id === s.task)!;
  const code = readFileSync(join(runDir, s.condition, `${s.task}.${s.trial}.tsx`), "utf8");
  const base = join(outDir, s.condition, `${s.task}.${s.trial}`);
  mkdirSync(join(outDir, s.condition), { recursive: true });
  const png: Record<Side, string> = { base: `${base}.base.png`, head: `${base}.head.png` };
  const result: PairResult = { task: s.task, condition: s.condition, trial: s.trial, outcome: "unrenderable", judgements: [], costUsd: 0 };

  let renderable = true;
  for (const side of ["base", "head"] as Side[]) {
    const r = await renderToHtml(code, versions[side]);
    if (!r.html?.trim() || !(await screenshot(r.html, png[side], versions[side]))) renderable = false;
  }
  if (!renderable) {
    results.push(result);
    console.log(`  ${s.condition.padEnd(10)} ${s.task.padEnd(18)} #${s.trial}  unrenderable`);
    continue;
  }
  if (readFileSync(png.base).equals(readFileSync(png.head))) {
    result.outcome = "identical"; // the design change doesn't touch this screen: nothing to judge, no cost
  } else if (args["dry-run"]) {
    result.outcome = "tie";
  } else {
    try {
      const first: Side = Math.random() < 0.5 ? "base" : "head";
      const j1 = await judgePair(anthropic, args["judge-model"]!, task, png, first, args.focus);
      result.judgements.push(j1);
      if (args["both-orders"]) {
        const j2 = await judgePair(anthropic, args["judge-model"]!, task, png, first === "base" ? "head" : "base", args.focus);
        result.judgements.push(j2);
        result.outcome = combineOrders(j1, j2);
      } else result.outcome = j1.verdict;
      result.costUsd = result.judgements.reduce((t, j) => t + (j.costUsd ?? 0), 0);
    } catch (e) {
      if (isFatalApiError(e)) {
        abortedReason = String(e instanceof Error ? e.message : e);
        break;
      }
      result.outcome = "failed";
      result.error = e instanceof Error ? e.message.slice(0, 200) : String(e);
      result.costUsd = result.judgements.reduce((t, j) => t + (j.costUsd ?? 0), 0);
    }
  }
  results.push(result);
  const why = result.judgements[0]?.reason ? `  ${result.judgements[0].reason}` : "";
  console.log(`  ${s.condition.padEnd(10)} ${s.task.padEnd(18)} #${s.trial}  ${result.outcome.padEnd(10)}${why}`);
}

// ---------- summary ----------
const count = (o: Outcome, rs = results) => rs.filter((r) => r.outcome === o).length;
const changed = results.filter((r) => !["identical", "unrenderable", "failed"].includes(r.outcome));
const failed = results.filter((r) => r.outcome === "failed");
const head = count("head");
const baseWins = count("base");
const ties = count("tie");
const p = signTest(head, baseWins);
const allJudgements = results.flatMap((r) => r.judgements).filter((j) => j.pick !== "tie");
const pickedA = allJudgements.filter((j) => j.pick === "A").length;
const spent = results.reduce((t, r) => t + r.costUsd, 0);
const perCall = 0.0075;
const verdict =
  args["dry-run"] ? "dry run" : head + baseWins === 0 ? "no decisive judgements" : p < 0.05 ? (head > baseWins ? "HEAD IS BETTER" : "BASE IS BETTER") : "no significant difference";

const byTask = [...new Set(results.map((r) => r.task))].map((t) => {
  const rs = results.filter((r) => r.task === t);
  return `| ${t} | ${count("head", rs)} | ${count("base", rs)} | ${count("tie", rs)} | ${count("identical", rs)} | ${count("failed", rs)} |`;
});

const report = [
  `# A/B: ${versions.base.label} → ${versions.head.label}${args.label ? ` — ${args.label}` : ""}`,
  "",
  `Outputs from run \`${source.runId}\` (${source.label ?? ""}) · judge \`${args["judge-model"]}\` · ${args["both-orders"] ? "both orders" : "randomised order"}`,
  "",
  `**Question:** ${args.focus}`,
  "",
  `**Verdict: ${verdict}**${args["dry-run"] ? "" : ` — head ${head}, base ${baseWins}, tie ${ties} (sign test p = ${p.toFixed(3)})`}`,
  "",
  `${results.length} pairs: ${changed.length} judged, ${count("identical")} pixel-identical (not judged), ${count("unrenderable")} unrenderable, ${failed.length} judge failures (counted neither way).`,
  ...failed.map((r) => `- ⚠ judge failed on ${r.condition}/${r.task} #${r.trial}: ${r.error}`),
  args["dry-run"]
    ? `Estimated cost to judge: ~$${(changed.length * perCall * (args["both-orders"] ? 2 : 1)).toFixed(2)}`
    : `Spent: $${spent.toFixed(2)}. Position check: Image A picked in ${pickedA}/${allJudgements.length} decisive judgements (≈50% means no position bias).`,
  ...(abortedReason ? ["", `✖ Aborted early: ${abortedReason.slice(0, 160)}`] : []),
  "",
  "| Task | Head wins | Base wins | Tie | Identical | Failed |",
  "| --- | --- | --- | --- | --- | --- |",
  ...byTask,
  "",
  "## Judge reasons",
  "",
  ...results
    .filter((r) => r.judgements.length)
    .map((r) => `- **${r.outcome}** ${r.condition}/${r.task} #${r.trial}: ${r.judgements.map((j) => j.reason).join(" / ")}`),
  "",
].join("\n");

writeFileSync(join(outDir, "ab.json"), JSON.stringify({ abId, base: versions.base.label, head: versions.head.label, source: source.runId, focus: args.focus, bothOrders: args["both-orders"], costUsd: spent, results }, null, 2));
writeFileSync(join(outDir, "report.md"), report);
writeFileSync(join(evalsDir, "results", "latest-ab.txt"), abId);
console.log("\n" + report.split("## Judge reasons")[0]);
if (abortedReason) process.exitCode = 1;

