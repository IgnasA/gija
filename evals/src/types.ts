export interface Task {
  id: string;
  title: string;
  prompt: string;
  /** Who the agent works for. Marketplace is the default, and what every run before v0.3 used. */
  brief?: "marketplace" | "general";
  expect: {
    /** Components that should appear in the JSX. */
    components: string[];
    /** Text that should appear in the rendered output (case-insensitive). */
    text: string[];
  };
  /** Criteria for the visual judge. */
  rubric: string[];
}

export interface Generation {
  code: string | null;
  /** Full final answer, for debugging failed extractions. */
  answer: string;
  toolCalls: { name: string; input: unknown }[];
  /** All input tokens, cached or not (comparable across runs with and without caching). */
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  /** USD, from evals/src/pricing.ts. Undefined when the model's price is unknown. */
  costUsd?: number;
  turns: number;
  ms: number;
  error?: string;
}

export interface GradeResult {
  /** 0–1 */
  score: number;
  details: unknown;
  /** USD spent producing this grade (LLM judge only). */
  costUsd?: number;
  /** Copied from an earlier run by --regrade instead of being recomputed. */
  carriedFrom?: string;
}

export interface SampleResult {
  task: string;
  condition: string;
  trial: number;
  generation: Omit<Generation, "code" | "answer">;
  grades: Record<string, GradeResult>;
  overall: number;
  /** Set by --regrade: the run whose outputs were re-scored. */
  regradedFrom?: string;
}

export interface RunFile {
  runId: string;
  label?: string;
  model: string;
  startedAt: string;
  docsSourceHash: string;
  conditions: string[];
  /** Total USD for this run (generation + judge), where prices are known. Regrades only count new judge calls. */
  costNote?: string;
  costUsd?: number;
  samples: SampleResult[];
}
