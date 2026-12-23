import Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
import type { Condition } from "./conditions.ts";
import { costOf } from "./pricing.ts";
import type { Generation, Task } from "./types.ts";

const MAX_TURNS = 14;
const serverPath = fileURLToPath(new URL("../../packages/mcp-server/src/index.ts", import.meta.url));

/**
 * Prompt caching. Breakpoint 1: the system prompt (and the tools, which precede it), identical for
 * every task in a condition, so llms-full's ~10k-token docs are read from cache after the first call.
 * Breakpoint 2 (multi-turn only): the newest message, so each MCP turn re-reads the whole earlier
 * conversation from cache instead of paying full price for it again.
 */
export function cachedRequest(system: string, messages: Anthropic.MessageParam[], multiTurn: boolean) {
  const systemBlocks: Anthropic.TextBlockParam[] = [{ type: "text", text: system, cache_control: { type: "ephemeral" } }];
  if (!multiTurn) return { system: systemBlocks, messages };
  const last = messages[messages.length - 1];
  const blocks = (typeof last.content === "string" ? [{ type: "text", text: last.content }] : [...last.content]) as Anthropic.ContentBlockParam[];
  const tail = { ...blocks[blocks.length - 1], cache_control: { type: "ephemeral" } } as Anthropic.ContentBlockParam;
  return { system: systemBlocks, messages: [...messages.slice(0, -1), { ...last, content: [...blocks.slice(0, -1), tail] }] as Anthropic.MessageParam[] };
}

export function extractCode(answer: string): string | null {
  const blocks = [...answer.matchAll(/```(?:tsx|jsx|typescript|ts)?\s*\n([\s\S]*?)```/g)].map((m) => m[1]);
  // Take the last block: agents often show snippets before the final file.
  return blocks.length ? blocks[blocks.length - 1].trim() + "\n" : null;
}

/** One shared MCP connection per run; tool calls are stateless. */
let mcpClient: Client | undefined;
async function getMcp() {
  if (!mcpClient) {
    mcpClient = new Client({ name: "gija-evals", version: "0.1.0" });
    await mcpClient.connect(new StdioClientTransport({ command: "npx", args: ["tsx", serverPath], stderr: "inherit" }));
  }
  return mcpClient;
}
export async function closeMcp() {
  await mcpClient?.close();
  mcpClient = undefined;
}

export async function generate(anthropic: Anthropic, model: string, condition: Condition, task: Task): Promise<Generation> {
  const started = Date.now();
  const result: Generation = { code: null, answer: "", toolCalls: [], inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0, turns: 0, ms: 0 };

  let tools: Anthropic.Tool[] = [];
  const mcp = condition.mcp ? await getMcp() : undefined;
  if (mcp) {
    const listed = await mcp.listTools();
    tools = listed.tools.map((t) => ({ name: t.name, description: t.description ?? "", input_schema: t.inputSchema as Anthropic.Tool.InputSchema }));
  }

  const messages: Anthropic.MessageParam[] = [{ role: "user", content: task.prompt }];
  try {
    while (result.turns < MAX_TURNS) {
      result.turns++;
      const res = await anthropic.messages.create({
        model,
        max_tokens: 8000,
        ...cachedRequest(condition.system(task.brief), messages, Boolean(mcp)),
        ...(tools.length ? { tools } : {}),
      });
      const u = res.usage;
      result.inputTokens += u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
      result.cacheReadTokens! += u.cache_read_input_tokens ?? 0;
      result.cacheWriteTokens! += u.cache_creation_input_tokens ?? 0;
      result.outputTokens += u.output_tokens;
      const cost = costOf(model, u);
      result.costUsd = cost === undefined || result.costUsd === undefined ? undefined : result.costUsd + cost;
      messages.push({ role: "assistant", content: res.content });

      const toolUses = res.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
      if (res.stop_reason !== "tool_use" || !toolUses.length || !mcp) {
        result.answer = res.content.map((b) => (b.type === "text" ? b.text : "")).join("\n");
        break;
      }
      const toolResults: Anthropic.ToolResultBlockParam[] = [];
      for (const use of toolUses) {
        result.toolCalls.push({ name: use.name, input: use.input });
        const out = await mcp.callTool({ name: use.name, arguments: use.input as Record<string, unknown> });
        const text = (out.content as { type: string; text?: string }[]).map((c) => c.text ?? "").join("\n");
        toolResults.push({ type: "tool_result", tool_use_id: use.id, content: text, is_error: Boolean(out.isError) });
      }
      messages.push({ role: "user", content: toolResults });
    }
    if (!result.answer) result.error = `No final answer within ${MAX_TURNS} turns`;
  } catch (e) {
    result.error = e instanceof Error ? e.message : String(e);
  }
  result.code = extractCode(result.answer);
  if (!result.code && !result.error) result.error = "No ```tsx block in the answer";
  result.ms = Date.now() - started;
  return result;
}
