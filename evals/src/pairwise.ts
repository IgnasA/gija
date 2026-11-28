/**
 * Pairwise (A/B) visual judging. The same agent output is rendered with two design versions and
 * the judge picks the better one. Relative judgements are far more sensitive to small design
 * changes than absolute 1–5 scores, and order is randomised to cancel position bias.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { costOf } from "./pricing.ts";
import type { Task } from "./types.ts";

export type Side = "base" | "head";
export type Verdict = Side | "tie";

export interface PairJudgement {
  /** Which version was shown first ("Image A"). */
  first: Side;
  verdict: Verdict;
  /** Raw pick before mapping: "A", "B" or "tie". */
  pick: "A" | "B" | "tie";
  reason: string;
  costUsd?: number;
}

export const DEFAULT_FOCUS = "Overall visual quality: which version would a strict senior product designer rather ship?";

export function pairPrompt(task: Task, focus: string) {
  return `You are a strict senior product designer. Two renderings of the same screen follow, labelled Image A and Image B. They were built from identical code; only the design system's styling differs, so differences may be subtle. Grey boxes are image placeholders.

The screen was built for: "${task.prompt}"

Judge ONLY this question: ${focus}

Look closely before deciding. If you cannot see a meaningful difference on that question, answer "tie"; do not guess.
Reply with only JSON: {"winner":"A"|"B"|"tie","reason":"one sentence naming the specific difference you saw"}`;
}

/** Asks the judge to compare two screenshots. `first` decides which version is shown as Image A. */
export async function judgePair(
  anthropic: Anthropic,
  model: string,
  task: Task,
  png: Record<Side, string>,
  first: Side,
  focus = DEFAULT_FOCUS,
): Promise<PairJudgement> {
  const second: Side = first === "base" ? "head" : "base";
  const img = (side: Side): Anthropic.ImageBlockParam => ({
    type: "image",
    source: { type: "base64", media_type: "image/png", data: readFileSync(png[side]).toString("base64") },
  });
  const res = await anthropic.messages.create({
    model,
    max_tokens: 400,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: "Image A:" },
          img(first),
          { type: "text", text: "Image B:" },
          img(second),
          { type: "text", text: pairPrompt(task, focus) },
        ],
      },
    ],
  });
  const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as { winner: string; reason: string };
  const pick = (["A", "B"].includes(json.winner) ? json.winner : "tie") as PairJudgement["pick"];
  const verdict: Verdict = pick === "tie" ? "tie" : pick === "A" ? first : second;
  return { first, verdict, pick, reason: json.reason, costUsd: costOf(model, res.usage) };
}

/** Two orders per pair: a win counts only if both orders agree; disagreement is position bias, scored as a tie. */
export function combineOrders(a: PairJudgement, b: PairJudgement): Verdict {
  return a.verdict === b.verdict ? a.verdict : "tie";
}

/** Two-sided exact sign test: probability of a split at least this lopsided if both versions were equal. */
export function signTest(wins: number, losses: number): number {
  const n = wins + losses;
  if (n === 0) return 1;
  const k = Math.min(wins, losses);
  let tail = 0;
  let c = 1; // C(n, 0)
  for (let i = 0; i <= k; i++) {
    tail += c;
    c = (c * (n - i)) / (i + 1);
  }
  return Math.min(1, (2 * tail) / 2 ** n);
}
