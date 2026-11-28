import type { RunFile, SampleResult } from "./types.ts";

export const GRADERS = ["typecheck", "lint", "render", "a11y", "requirements", "visual"];

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const pct = (x: number) => (Number.isNaN(x) ? "–" : `${Math.round(x * 100)}%`);

export interface ConditionSummary {
  condition: string;
  n: number;
  overall: number;
  passRate: number;
  graders: Record<string, number>;
  avgInputTokens: number;
  avgOutputTokens: number;
  avgToolCalls: number;
  avgSeconds: number;
  /** Mean generation USD per sample (judge excluded, so runs with/without --judge compare); NaN if unknown. */
  avgCost: number;
  /** Share of input tokens served from the prompt cache. */
  cacheHitRate: number;
  failures: number;
}

/** A sample "passes" if it type-checks, renders, has no lint errors and meets every requirement. */
export const passes = (s: SampleResult) =>
  s.grades.typecheck?.score === 1 && s.grades.render?.score === 1 && (s.grades.lint?.details as { errors: number })?.errors === 0 && s.grades.requirements?.score === 1;

export function summarise(run: RunFile): ConditionSummary[] {
  return run.conditions.map((condition) => {
    const samples = run.samples.filter((s) => s.condition === condition);
    const graders = Object.fromEntries(
      GRADERS.map((g) => [g, mean(samples.filter((s) => s.grades[g]).map((s) => s.grades[g].score))]),
    );
    return {
      condition,
      n: samples.length,
      overall: mean(samples.map((s) => s.overall)),
      passRate: mean(samples.map((s) => (passes(s) ? 1 : 0))),
      graders,
      avgInputTokens: mean(samples.map((s) => s.generation.inputTokens)),
      avgOutputTokens: mean(samples.map((s) => s.generation.outputTokens)),
      avgToolCalls: mean(samples.map((s) => s.generation.toolCalls.length)),
      avgSeconds: mean(samples.map((s) => s.generation.ms / 1000)),
      avgCost: mean(
        samples.filter((s) => s.generation.costUsd !== undefined).map((s) => s.generation.costUsd!),
      ),
      cacheHitRate:
        samples.reduce((t, s) => t + (s.generation.cacheReadTokens ?? 0), 0) / Math.max(1, samples.reduce((t, s) => t + s.generation.inputTokens, 0)),
      failures: samples.filter((s) => s.generation.error).length,
    };
  });
}

export function markdownReport(run: RunFile): string {
  const summary = summarise(run);
  const graders = GRADERS.filter((g) => summary.some((s) => !Number.isNaN(s.graders[g])));
  const tasks = [...new Set(run.samples.map((s) => s.task))];

  // Most common lint rules per condition: the "what to fix in the docs next" list.
  const ruleCounts = (condition: string) => {
    const counts = new Map<string, number>();
    for (const s of run.samples.filter((x) => x.condition === condition))
      for (const v of ((s.grades.lint?.details as { violations?: { rule: string }[] })?.violations ?? []))
        counts.set(v.rule, (counts.get(v.rule) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  };

  return [
    `# Eval run ${run.runId}${run.label ? ` — ${run.label}` : ""}`,
    "",
    `Model \`${run.model}\` · docs source hash \`${run.docsSourceHash}\` · ${run.samples.length} samples · ${run.startedAt}`,
    "",
    run.costUsd !== undefined ? `**Spent by this run: $${run.costUsd.toFixed(2)}**${run.samples.some((s) => s.regradedFrom) ? " (re-grade: generation was not repeated)" : ""}` : "",
    "",
    "## Summary",
    "",
    `| Condition | Pass rate | Overall | ${graders.join(" | ")} | Input tok | Cache hit | Output tok | Tool calls | Seconds | Gen $/sample |`,
    `| --- | --- | --- | ${graders.map(() => "---").join(" | ")} | --- | --- | --- | --- | --- | --- |`,
    ...summary.map(
      (s) =>
        `| ${s.condition} | **${pct(s.passRate)}** | ${pct(s.overall)} | ${graders.map((g) => pct(s.graders[g])).join(" | ")} | ${Math.round(s.avgInputTokens)} | ${pct(s.cacheHitRate)} | ${Math.round(s.avgOutputTokens)} | ${s.avgToolCalls.toFixed(1)} | ${s.avgSeconds.toFixed(1)} | ${Number.isNaN(s.avgCost) ? "–" : `$${s.avgCost.toFixed(4)}`} |`,
    ),
    "",
    "Pass = type-checks, renders, zero lint errors and every required component/text present.",
    "",
    "## Overall by task",
    "",
    `| Task | ${run.conditions.join(" | ")} |`,
    `| --- | ${run.conditions.map(() => "---").join(" | ")} |`,
    ...tasks.map(
      (t) => `| ${t} | ${run.conditions.map((c) => pct(mean(run.samples.filter((s) => s.task === t && s.condition === c).map((s) => s.overall)))).join(" | ")} |`,
    ),
    "",
    "## Most frequent rule violations",
    "",
    ...run.conditions.flatMap((c) => {
      const top = ruleCounts(c);
      return [`**${c}**: ${top.length ? top.map(([r, n]) => `${r} ×${n}`).join(", ") : "none"}`, ""];
    }),
  ].join("\n");
}
