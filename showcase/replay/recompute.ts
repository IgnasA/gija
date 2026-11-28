import { readFileSync, writeFileSync } from "node:fs";
import { conditions } from "./evals/src/conditions.ts";
import { listComponents, searchDocs, getComponent, getTokens, validateCode } from "./packages/mcp-server/src/tools.ts";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const s = d.samples.find((x: any) => x.task === "seller-header" && x.condition === "mcp" && x.trial === 1);
const run = (c: any) => {
  switch (c.name) {
    case "list_components": return listComponents(c.input.category);
    case "search_docs": return searchDocs(c.input.query);
    case "get_component": return getComponent(c.input.name);
    case "get_tokens": return getTokens(c.input.category);
    case "validate_code": return validateCode(c.input.code);
  }
};
const calls = s.generation.toolCalls.map((c: any) => ({ ...c, output: run(c) }));
const tasks = JSON.parse(readFileSync("evals/tasks/tasks.json", "utf8"));
const task = (Array.isArray(tasks) ? tasks : tasks.tasks).find((t: any) => t.id === s.task);
writeFileSync(process.argv[3], JSON.stringify({
  system: conditions.mcp.system(), brief: task.prompt, taskTitle: task.title,
  run: { runId: d.runId, label: d.label, model: d.model, startedAt: d.startedAt, docsSourceHash: d.docsSourceHash },
  sample: { task: s.task, condition: s.condition, trial: s.trial, overall: s.overall, grades: s.grades,
    tokens: { input: s.generation.inputTokens, output: s.generation.outputTokens }, turns: s.generation.turns, ms: s.generation.ms },
  calls,
}, null, 1));
