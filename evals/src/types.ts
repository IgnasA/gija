export interface Task {
  id: string;
  title: string;
  prompt: string;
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
  inputTokens: number;
  outputTokens: number;
  turns: number;
  ms: number;
  error?: string;
}

export interface GradeResult {
  /** 0–1 */
  score: number;
  details: unknown;
}

export interface SampleResult {
  task: string;
  condition: string;
  trial: number;
  generation: Omit<Generation, "code" | "answer">;
  grades: Record<string, GradeResult>;
  overall: number;
}

export interface RunFile {
  runId: string;
  label?: string;
  model: string;
  startedAt: string;
  docsSourceHash: string;
  conditions: string[];
  samples: SampleResult[];
}
