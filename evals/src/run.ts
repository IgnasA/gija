import Anthropic from "@anthropic-ai/sdk";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildManifest } from "@gija/docs";
import { conditions } from "./conditions.ts";

/** exports-only always scores ~0% pass; it's a one-off baseline, not worth paying for on every run. */
const DEFAULT_CONDITIONS = ["llms-full", "mcp"];
import { closeMcp, generate } from "./generate.ts";
import { gradeA11y, gradeLint, gradeRender, gradeRequirements, gradeTypecheck, gradeVisual, overall, renderToHtml, screenshot } from "./graders.ts";
import { markdownReport, summarise } from "./report.ts";
import type { Generation, GradeResult, RunFile, SampleResult, Task } from "./types.ts";
import { FatalRunError, isFatalApiError } from "./errors.ts";

const HELP = `Usage: npm run eval -- [options]

  --conditions a,b     Conditions to run (default: ${DEFAULT_CONDITIONS.join(",")}; "all" adds exports-only,
                       a fixed no-docs baseline worth re-running only when the model changes)
  --tasks a,b          Task ids (default: all in evals/tasks/tasks.json)
  --trials N           Samples per task × condition (default 1; use 3+ before trusting a delta)
  --model ID           Generation model (default: $EVAL_MODEL or claude-sonnet-5-5)
  --judge              Add the visual grader (Playwright screenshot + LLM judge)
  --screenshots        Save a PNG of every rendered sample (no API key needed)
  --judge-model ID     Judge model (default: same as --model)
  --fixtures DIR       Offline: grade saved .tsx files in DIR/<condition>/<task>.tsx instead of calling a model
  --regrade RUN        Re-score a previous run's saved outputs with the current graders (no generation cost).
                       RUN is a run id under evals/results/ or a path to a run directory. The visual grade is
                       carried over from that run unless --judge is given (then it is re-judged, which costs).
  --label TEXT         Label for this run, e.g. "v2 docs: composition rules"
  --concurrency N      Parallel generations (default 3)
`;

const { values: args } = parseArgs({
  options: {
    conditions: { type: "string" },
    tasks: { type: "string" },
    trials: { type: "string", default: "1" },
    model: { type: "string", default: process.env.EVAL_MODEL ?? "claude-sonnet-5-5" },
    judge: { type: "boolean", default: false },
    screenshots: { type: "boolean", default: false },
    "judge-model": { type: "string" },
    fixtures: { type: "string" },
    regrade: { type: "string" },
    label: { type: "string" },
    concurrency: { type: "string", default: "3" },
    help: { type: "boolean", default: false },
  },
});
if (args.help) {
  console.log(HELP);
  process.exit(0);
}

const evalsDir = fileURLToPath(new URL("..", import.meta.url));
const allTasks: Task[] = JSON.parse(readFileSync(join(evalsDir, "tasks", "tasks.json"), "utf8"));
const tasks = args.tasks ? allTasks.filter((t) => args.tasks!.split(",").includes(t.id)) : allTasks;
const trials = Number(args.trials);

const fixturesDir = args.fixtures;
const regradeDir = args.regrade
  ? existsSync(join(evalsDir, "results", args.regrade, "results.json"))
    ? join(evalsDir, "results", args.regrade)
    : args.regrade
  : undefined;
if (regradeDir && !existsSync(join(regradeDir, "results.json"))) throw new Error(`No results.json in ${regradeDir}`);
const regradeRun: RunFile | undefined = regradeDir ? JSON.parse(readFileSync(join(regradeDir, "results.json"), "utf8")) : undefined;

const savedDir = fixturesDir ?? regradeDir;
const requested =
  args.conditions === "all" ? Object.keys(conditions) : args.conditions ? args.conditions.split(",") : savedDir ? undefined : DEFAULT_CONDITIONS;
const conditionNames = savedDir
  ? readdirSync(savedDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && (!requested || requested.includes(d.name)))
      .map((d) => d.name)
  : requested!;
for (const c of conditionNames) if (!savedDir && !conditions[c]) throw new Error(`Unknown condition "${c}"`);

const needsApi = !savedDir || args.judge;
if (needsApi && !process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY is not set. Set it, or use --fixtures for an offline run.");
  process.exit(1);
}
const anthropic = needsApi ? new Anthropic() : (undefined as unknown as Anthropic);

const runId = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const outDir = join(evalsDir, "results", runId);
mkdirSync(outDir, { recursive: true });

async function sample(task: Task, condition: string, trial: number): Promise<SampleResult> {
  const base = join(outDir, condition, `${task.id}.${trial}`);
  mkdirSync(join(outDir, condition), { recursive: true });

  let gen: Generation;
  let previous: SampleResult | undefined;
  if (regradeDir) {
    previous = regradeRun!.samples.find((s) => s.condition === condition && s.task === task.id && s.trial === trial);
    const path = join(regradeDir, condition, `${task.id}.${trial}.tsx`);
    const code = existsSync(path) ? readFileSync(path, "utf8") : null;
    gen = { ...(previous?.generation ?? { toolCalls: [], inputTokens: 0, outputTokens: 0, turns: 0, ms: 0 }), code, answer: "" };
    if (!code) gen.error ??= "no saved output";
  } else if (fixturesDir) {
    const path = join(fixturesDir, condition, `${task.id}.tsx`);
    const code = existsSync(path) ? readFileSync(path, "utf8") : null;
    gen = { code, answer: "", toolCalls: [], inputTokens: 0, outputTokens: 0, turns: 0, ms: 0, error: code ? undefined : "no fixture" };
  } else {
    gen = await generate(anthropic, args.model!, conditions[condition], task);
    writeFileSync(`${base}.answer.md`, gen.answer);
  }

  if (gen.error && isFatalApiError(gen.error)) throw new FatalRunError(gen.error);

  const grades: Record<string, GradeResult> = {};
  if (gen.code) {
    writeFileSync(`${base}.tsx`, gen.code);
    grades.typecheck = gradeTypecheck(gen.code);
    grades.lint = gradeLint(gen.code);
    const rendered = await renderToHtml(gen.code);
    grades.render = gradeRender(rendered);
    grades.a11y = await gradeA11y(rendered.html);
    grades.requirements = gradeRequirements(task, gen.code, rendered.html);
    if (rendered.html?.trim()) writeFileSync(`${base}.html`, rendered.html);
    if (previous?.grades.visual && !args.judge) grades.visual = { ...previous.grades.visual, costUsd: undefined, carriedFrom: regradeRun!.runId };
    if ((args.judge || args.screenshots) && rendered.html?.trim()) {
      const png = `${base}.png`;
      if (!(await screenshot(rendered.html, png))) console.warn("  (screenshot skipped: run `npx playwright install chromium`)");
      else if (args.judge) {
        try {
          grades.visual = await gradeVisual(anthropic, args["judge-model"] ?? args.model!, task, png);
        } catch (e) {
          if (isFatalApiError(e)) throw new FatalRunError(String(e instanceof Error ? e.message : e));
          console.warn(`  (visual judge failed for ${task.id} #${trial}: ${e instanceof Error ? e.message.slice(0, 120) : e})`);
        }
      }
    }
  } else {
    for (const g of ["typecheck", "lint", "render", "a11y", "requirements"]) grades[g] = { score: 0, details: gen.error ?? "no code" };
  }

  const { code: _c, answer: _a, ...generation } = gen;
  const result: SampleResult = {
    task: task.id,
    condition,
    trial,
    generation,
    grades,
    overall: overall(grades),
    ...(regradeRun ? { regradedFrom: regradeRun.runId } : {}),
  };
  writeFileSync(`${base}.json`, JSON.stringify(result, null, 2));
  const visual = grades.visual ? `  visual ${(grades.visual.score * 100).toFixed(0).padStart(3)}%` : "";
  console.log(`  ${condition.padEnd(14)} ${task.id.padEnd(18)} #${trial}  overall ${(result.overall * 100).toFixed(0).padStart(3)}%${visual}${gen.error ? `  (${gen.error})` : ""}`);
  return result;
}

// Simple concurrency pool.
// In fixture mode only grade the files that exist.
const hasFixture = (c: string, t: Task) => !fixturesDir || existsSync(join(fixturesDir, c, `${t.id}.tsx`));
const jobs = regradeRun
  ? regradeRun.samples
      .filter((s) => conditionNames.includes(s.condition) && tasks.some((t) => t.id === s.task))
      .map((s) => () => sample(tasks.find((t) => t.id === s.task)!, s.condition, s.trial))
  : conditionNames.flatMap((c) =>
      tasks.filter((t) => hasFixture(c, t)).flatMap((t) => Array.from({ length: fixturesDir ? 1 : trials }, (_, i) => () => sample(t, c, i + 1))),
    );
const samples: SampleResult[] = [];
let abortedReason: string | undefined;
const totalJobs = jobs.length;
const limit = savedDir ? 1 : Number(args.concurrency);
console.log(`${regradeRun ? `Re-grading ${regradeRun.runId}:` : "Running"} ${jobs.length} samples (${conditionNames.join(", ")}) → ${outDir}`);
await Promise.all(
  Array.from({ length: limit }, async () => {
    while (jobs.length && !abortedReason) {
      try {
        samples.push(await jobs.shift()!());
      } catch (e) {
        // Billing/auth errors will fail every remaining call: stop, but keep what we have.
        if (e instanceof FatalRunError) abortedReason ??= e.message;
        else throw e;
      }
    }
  }),
);
await closeMcp();

// Money actually spent by this invocation: new generations plus new judge calls (carried grades cost nothing).
const spent = samples.reduce(
  (sum, s) => sum + (regradeRun || fixturesDir ? 0 : (s.generation.costUsd ?? 0)) + (s.grades.visual?.carriedFrom ? 0 : (s.grades.visual?.costUsd ?? 0)),
  0,
);
const label = args.label ?? (regradeRun ? `regrade of ${regradeRun.label ?? regradeRun.runId}` : undefined);
const run: RunFile = {
  runId,
  label: abortedReason ? `${label ?? "run"} (ABORTED after ${samples.length}/${totalJobs} samples)` : label,
  model: fixturesDir ? `fixtures:${fixturesDir}` : regradeRun ? regradeRun.model : args.model!,
  costUsd: spent,
  startedAt: new Date().toISOString(),
  docsSourceHash: buildManifest().sourceHash,
  conditions: conditionNames,
  samples: samples.sort((a, b) => a.condition.localeCompare(b.condition) || a.task.localeCompare(b.task) || a.trial - b.trial),
};
writeFileSync(join(outDir, "results.json"), JSON.stringify(run, null, 2));
const report = markdownReport(run);
writeFileSync(join(outDir, "report.md"), report);
writeFileSync(join(evalsDir, "results", "latest.txt"), runId);

console.log("\n" + report);
if (abortedReason) {
  console.error(`\n✖ Run aborted after ${samples.length}/${totalJobs} samples: ${abortedReason.slice(0, 200)}`);
  process.exitCode = 1;
}
for (const s of summarise(run)) if (s.failures) console.log(`⚠ ${s.condition}: ${s.failures} sample(s) produced no code`);
console.log(`Full report: ${join(outDir, "report.md")}`);
