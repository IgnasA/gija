import type Anthropic from "@anthropic-ai/sdk";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { combineOrders, judgePair, signTest } from "../src/pairwise.ts";
import type { Task } from "../src/types.ts";

const task = { id: "t", title: "t", prompt: "Build a thing", expect: { components: [], text: [] }, rubric: [] } as Task;
const dir = mkdtempSync(join(tmpdir(), "pair-"));
const png = { base: join(dir, "base.png"), head: join(dir, "head.png") };
writeFileSync(png.base, "BASE");
writeFileSync(png.head, "HEAD");

/** A judge with total position bias: always prefers whichever image is shown first. */
function alwaysA() {
  const shown: string[] = [];
  const create = async (req: Anthropic.MessageCreateParams) => {
    const content = req.messages[0].content as Anthropic.ContentBlockParam[];
    const firstImage = content.find((b) => b.type === "image") as Anthropic.ImageBlockParam;
    shown.push(Buffer.from((firstImage.source as Anthropic.Base64ImageSource).data, "base64").toString());
    return { content: [{ type: "text", text: '{"winner":"A","reason":"looks better"}' }], usage: { input_tokens: 3000, output_tokens: 40 } };
  };
  return { client: { messages: { create } } as unknown as Anthropic, shown };
}

describe("judgePair", () => {
  it("maps the judge's pick back to base/head according to display order", async () => {
    const { client, shown } = alwaysA();
    expect((await judgePair(client, "claude-sonnet-5-5", task, png, "head")).verdict).toBe("head");
    expect((await judgePair(client, "claude-sonnet-5-5", task, png, "base")).verdict).toBe("base");
    expect(shown).toEqual(["HEAD", "BASE"]);
  });
  it("records cost", async () => {
    const { client } = alwaysA();
    expect((await judgePair(client, "claude-sonnet-5-5", task, png, "base")).costUsd).toBeCloseTo((3000 * 2 + 40 * 10) / 1e6, 10);
  });
  it("both-orders turns pure position bias into a tie", async () => {
    const { client } = alwaysA();
    const a = await judgePair(client, "claude-sonnet-5-5", task, png, "base");
    const b = await judgePair(client, "claude-sonnet-5-5", task, png, "head");
    expect(combineOrders(a, b)).toBe("tie");
  });
});

describe("signTest", () => {
  it("is 1 for an even split and tiny for a clean sweep", () => {
    expect(signTest(5, 5)).toBe(1);
    expect(signTest(10, 0)).toBeCloseTo(2 / 1024, 6);
  });
  it("matches the exact binomial for 8 vs 2", () => {
    expect(signTest(8, 2)).toBeCloseTo((2 * (1 + 10 + 45)) / 1024, 6); // ≈ 0.109
  });
  it("handles no decisive judgements", () => {
    expect(signTest(0, 0)).toBe(1);
  });
});
