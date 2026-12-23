import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gradeA11y, gradeLint, gradeRender, gradeRequirements, gradeTypecheck, overall, renderToHtml } from "../src/graders.ts";
import type { Task } from "../src/types.ts";

const tasks: Task[] = JSON.parse(readFileSync(new URL("../tasks/tasks.json", import.meta.url), "utf8"));
const fixture = (cond: string, id: string) => readFileSync(new URL(`../fixtures/${cond}/${id}.tsx`, import.meta.url), "utf8");

async function grade(task: Task, code: string) {
  const r = await renderToHtml(code);
  const grades = {
    typecheck: gradeTypecheck(code),
    lint: gradeLint(code),
    render: gradeRender(r),
    a11y: await gradeA11y(r.html),
    requirements: gradeRequirements(task, code, r.html),
  };
  return overall(grades);
}

// Meta-eval: if the graders can't tell known-good from known-bad, no eval number means anything.
describe.each(["seller-wardrobe", "make-offer", "order-summary", "workspace-settings", "invoice-list", "sign-up-form", "help-page", "import-status"])("graders on %s", (id) => {
  it("score the good fixture well above the naive one", async () => {
    const task = tasks.find((t) => t.id === id)!;
    const good = await grade(task, fixture("good", id));
    const naive = await grade(task, fixture("naive", id));
    expect(good).toBeGreaterThan(0.9);
    expect(good - naive).toBeGreaterThan(0.3);
  });
});

it("treats an empty render as a failure", () => {
  expect(gradeRender({ html: "" }).score).toBe(0);
});

it("doesn't penalise an agent for rendering its own <main>", async () => {
  expect((await gradeA11y(`<main><h1>Favourites</h1><p>Nothing yet</p></main>`)).details).toEqual([]);
});

import { isFatalApiError } from "../src/errors.ts";
it("treats billing and auth errors as fatal, other API errors as per-sample", () => {
  expect(isFatalApiError(new Error('400 {"message":"Your credit balance is too low to access the Anthropic API."}'))).toBe(true);
  expect(isFatalApiError("401 authentication_error: invalid x-api-key")).toBe(true);
  expect(isFatalApiError(new Error("529 overloaded_error"))).toBe(false);
});

import { conditions } from "../src/conditions.ts";
it("only general tasks drop the marketplace persona", () => {
  for (const t of tasks) for (const c of Object.values(conditions)) {
    expect(c.system(t.brief).includes("second-hand fashion marketplace")).toBe(t.brief !== "general");
  }
});
