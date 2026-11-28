/**
 * Tool implementations, kept separate from the MCP transport so evals and tests can call them directly.
 * Every response is plain text/markdown: that is what models read best.
 */
import { buildManifest, componentMarkdown, llmsTxt, tokensMarkdown, type Manifest } from "@gija/docs";
import { formatResult, validate } from "@gija/lint";

let cached: Manifest | undefined;
/** Built from source at startup, so the server can never serve docs that disagree with the code. */
export const manifest = () => (cached ??= buildManifest());

export function listComponents(category?: string): string {
  const m = manifest();
  const list = category ? m.components.filter((c) => c.category === category) : m.components;
  if (!list.length) return `No components in category "${category}". Categories: ${[...new Set(m.components.map((c) => c.category))].join(", ")}.`;
  return [
    `Gija components (import from "@gija/ui"). Call get_component for props, rules and examples before using one.`,
    "",
    ...list.map((c) => `- ${c.name} [${c.category}]: ${c.summary}`),
    "",
    "Global rules:",
    ...m.rules.map((r) => `- ${r}`),
  ].join("\n");
}

export function getComponent(name: string): string {
  const m = manifest();
  const c = m.components.find((x) => x.name.toLowerCase() === name.toLowerCase());
  if (!c) return `No component named "${name}". Available: ${m.components.map((x) => x.name).join(", ")}.`;
  return componentMarkdown(c);
}

export function getTokens(category?: string): string {
  const m = manifest();
  const cats = [...new Set(m.tokens.map((t) => t.path.split(".")[0]))];
  if (category && !cats.includes(category)) return `Unknown category "${category}". Categories: ${cats.join(", ")}.`;
  return [
    "Prefer component props over tokens. Use tokens only when no prop covers the need.",
    "",
    tokensMarkdown(m, category),
  ].join("\n");
}

/** Small keyword search over components, rules and guidance. Good enough for 8 components; swap for embeddings at scale. */
export function searchDocs(query: string): string {
  const m = manifest();
  const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  const scored = m.components
    .map((c) => {
      const haystack = [c.name, c.summary, ...c.whenToUse, ...c.whenNotToUse.map((w) => `${w.rule} ${w.instead ?? ""}`), ...(c.composition ?? [])]
        .join(" ")
        .toLowerCase();
      const score = terms.reduce((s, t) => s + (haystack.split(t).length - 1) + (c.name.toLowerCase().includes(t) ? 5 : 0), 0);
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  if (!scored.length) return `Nothing matched "${query}". Try list_components.`;
  return scored
    .map(({ c }) => [`## ${c.name}`, c.summary, ...c.whenToUse.map((w) => `- ${w}`), ...(c.composition ?? []).map((x) => `- ${x}`)].join("\n"))
    .join("\n\n");
}

export function validateCode(code: string): string {
  return formatResult(validate(code));
}

export const llmsIndex = () => llmsTxt(manifest());
