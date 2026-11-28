import type Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";
import { afterAll, expect, it } from "vitest";
import { conditions } from "../src/conditions.ts";
import { closeMcp, extractCode, generate } from "../src/generate.ts";
import type { Task } from "../src/types.ts";

const task: Task = JSON.parse(readFileSync(new URL("../tasks/tasks.json", import.meta.url), "utf8"))[2];
const finalCode = readFileSync(new URL("../fixtures/good/order-summary.tsx", import.meta.url), "utf8");

/** Scripted model: lists components, reads one, validates, then answers. Exercises the real MCP server. */
function fakeAnthropic() {
  const script = [
    { name: "list_components", input: {} },
    { name: "get_component", input: { name: "Card" } },
    { name: "validate_code", input: { code: finalCode } },
  ];
  const seenToolResults: string[] = [];
  const requests: Anthropic.MessageCreateParams[] = [];
  let i = 0;
  const create = async (req: Anthropic.MessageCreateParams) => {
    requests.push(structuredClone(req));
    const last = req.messages[req.messages.length - 1];
    if (Array.isArray(last.content)) for (const b of last.content) if (b.type === "tool_result") seenToolResults.push(String(b.content));
    // First call writes the cache, later calls read it.
    const usage = i === 0
      ? { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 0, cache_creation_input_tokens: 2000 }
      : { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 2000, cache_creation_input_tokens: 300 };
    const step = script[i++];
    if (step) return { content: [{ type: "tool_use", id: `t${i}`, ...step }], stop_reason: "tool_use", usage };
    return { content: [{ type: "text", text: `Done.\n\n\`\`\`tsx\n${finalCode}\`\`\`` }], stop_reason: "end_turn", usage };
  };
  return { client: { messages: { create } } as unknown as Anthropic, seenToolResults, requests };
}

afterAll(() => closeMcp());

it("runs the MCP tool loop end to end", async () => {
  const { client, seenToolResults } = fakeAnthropic();
  const gen = await generate(client, "fake", conditions.mcp, task);
  expect(gen.error).toBeUndefined();
  expect(gen.toolCalls.map((t) => t.name)).toEqual(["list_components", "get_component", "validate_code"]);
  expect(seenToolResults[1]).toContain("# Card");
  expect(seenToolResults[2]).toContain("No problems");
  expect(gen.code).toContain("Order summary");
  expect(gen.turns).toBe(4);
});

it("caches the system prompt and, on MCP turns, the conversation so far", async () => {
  const { client, requests } = fakeAnthropic();
  const gen = await generate(client, "claude-sonnet-5-5", conditions.mcp, task);
  const blocks = (r: Anthropic.MessageCreateParams) =>
    r.messages.flatMap((m) => (typeof m.content === "string" ? [] : m.content)) as { cache_control?: unknown }[];
  for (const r of requests) {
    expect((r.system as Anthropic.TextBlockParam[])[0].cache_control).toEqual({ type: "ephemeral" });
    const marked = blocks(r).filter((b) => b.cache_control);
    expect(marked).toHaveLength(1); // only the newest block: max 4 breakpoints per request
    expect(blocks(r).at(-1)!.cache_control).toEqual({ type: "ephemeral" });
  }
  // Cost: 4 calls × (100 in × $2 + 50 out × $10) + 2000 write × $2.50 + 3 × (2000 read × $0.20 + 300 write × $2.50), per MTok
  const expected = (4 * (100 * 2 + 50 * 10) + 2000 * 2.5 + 3 * (2000 * 0.2 + 300 * 2.5)) / 1e6;
  expect(gen.costUsd).toBeCloseTo(expected, 10);
  expect(gen.cacheReadTokens).toBe(6000);
});

it("single-turn conditions cache only the system prompt", async () => {
  const { client, requests } = fakeAnthropic();
  await generate(client, "claude-sonnet-5-5", conditions["llms-full"], task).catch(() => {});
  expect((requests[0].system as Anthropic.TextBlockParam[])[0].cache_control).toBeDefined();
  expect(requests[0].messages[0].content).toBe(task.prompt);
});

it("leaves cost undefined for models without a price", async () => {
  const { client } = fakeAnthropic();
  expect((await generate(client, "some-unpriced-model", conditions.mcp, task)).costUsd).toBeUndefined();
});

it("extracts the last tsx block", () => {
  expect(extractCode("```tsx\nfirst\n```\ntext\n```tsx\nsecond\n```")).toBe("second\n");
});
