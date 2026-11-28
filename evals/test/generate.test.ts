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
  let i = 0;
  const create = async (req: Anthropic.MessageCreateParams) => {
    const last = req.messages[req.messages.length - 1];
    if (Array.isArray(last.content)) for (const b of last.content) if (b.type === "tool_result") seenToolResults.push(String(b.content));
    const usage = { input_tokens: 100, output_tokens: 50, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
    const step = script[i++];
    if (step) return { content: [{ type: "tool_use", id: `t${i}`, ...step }], stop_reason: "tool_use", usage };
    return { content: [{ type: "text", text: `Done.\n\n\`\`\`tsx\n${finalCode}\`\`\`` }], stop_reason: "end_turn", usage };
  };
  return { client: { messages: { create } } as unknown as Anthropic, seenToolResults };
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

it("extracts the last tsx block", () => {
  expect(extractCode("```tsx\nfirst\n```\ntext\n```tsx\nsecond\n```")).toBe("second\n");
});
