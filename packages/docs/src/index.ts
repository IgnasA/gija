import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { semanticTokens, type Token } from "@gija/tokens";
import { componentMeta, type ComponentMeta } from "@gija/ui/meta";
import { extractComponents, type PropDoc } from "./extract-props.ts";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const componentsDir = join(repoRoot, "packages", "ui", "src", "components");

export interface ComponentDoc extends ComponentMeta {
  importFrom: "@gija/ui";
  props: PropDoc[];
  extends: string[];
  source: string;
}

export interface Manifest {
  system: string;
  version: string;
  /** Hash of the sources the manifest was generated from; changes whenever code or meta change. */
  sourceHash: string;
  setup: string[];
  rules: string[];
  components: ComponentDoc[];
  tokens: Pick<Token, "path" | "cssVar" | "type" | "value" | "description">[];
}

/** System-wide rules. These are what agents most often get wrong, so they are stated up front. */
export const globalRules = [
  "Import every component from \"@gija/ui\". Do not use other UI libraries, Tailwind, CSS-in-JS or custom CSS files.",
  "For navigation use Link (pass your router's link as `as`). Never write raw <button>, <input>, <textarea>, <select>, <table>, <details>, <dialog>, <h1>–<h6> or <p>: use Button, the form components (Input, Textarea, Select, Checkbox, RadioGroup, Switch), Table, Disclosure, Modal and Text.",
  "Never use inline `style` for spacing or colour. Spacing comes from Stack `gap`/`padding` and Card `padding`; colour comes from component props (`tone`, `variant`).",
  "If you truly need a raw value, use a semantic CSS variable (var(--gija-color-…)); never hex/rgb literals and never var(--gija-palette-…) primitives.",
  "Do not use internal `gija-*` class names; they are private to the component library.",
  "One primary Button per view. In button groups the primary action goes last.",
  "Every image needs meaningful alt text; every form field needs a visible label.",
];

export const setup = [
  "import \"@gija/tokens/tokens.css\"; import \"@gija/ui/styles.css\"; once at the app root.",
  "import { Button, Stack, Text } from \"@gija/ui\";",
];

export function buildManifest(): Manifest {
  const files = readdirSync(componentsDir)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => join(componentsDir, f))
    .sort();
  const extracted = extractComponents(files);

  // Drift guards: every component has meta, every meta has a component.
  const metaNames = new Set(componentMeta.map((m) => m.name));
  const codeNames = new Set(extracted.map((c) => c.name));
  const missingMeta = [...codeNames].filter((n) => !metaNames.has(n));
  const missingCode = [...metaNames].filter((n) => !codeNames.has(n));
  if (missingMeta.length) throw new Error(`Components without a .meta.ts file: ${missingMeta.join(", ")}`);
  if (missingCode.length) throw new Error(`Meta files without a component: ${missingCode.join(", ")}`);

  const hash = createHash("sha256");
  for (const f of readdirSync(componentsDir).sort()) hash.update(readFileSync(join(componentsDir, f)));
  hash.update(readFileSync(join(repoRoot, "packages", "tokens", "src", "tokens.json")));

  const components = componentMeta.map((m) => {
    const code = extracted.find((c) => c.name === m.name)!;
    return { ...m, importFrom: "@gija/ui" as const, props: code.props, extends: code.extends, source: relative(repoRoot, code.file) };
  });

  return {
    system: "Gija",
    version: "0.3.0",
    sourceHash: hash.digest("hex").slice(0, 12),
    setup,
    rules: globalRules,
    components,
    tokens: semanticTokens.map(({ path, cssVar, type, value, description }) => ({ path, cssVar, type, value, description })),
  };
}

// ---------- Renderers ----------

const propsTable = (props: PropDoc[]) =>
  [
    "| Prop | Type | Required | Default | Description |",
    "| --- | --- | --- | --- | --- |",
    ...props.map(
      (p) =>
        `| \`${p.name}\` | \`${p.type.replace(/\|/g, "\\|")}\` | ${p.required ? "yes" : "no"} | ${p.default ? `\`${p.default}\`` : ""} | ${p.description ?? ""} |`,
    ),
  ].join("\n");

export function componentMarkdown(c: ComponentDoc): string {
  return [
    `# ${c.name}`,
    "",
    c.summary,
    "",
    "```tsx",
    `import { ${c.name} } from "@gija/ui";`,
    "```",
    "",
    "## When to use",
    ...c.whenToUse.map((w) => `- ${w}`),
    "",
    "## When not to use",
    ...c.whenNotToUse.map((w) => `- ${w.rule}${w.instead ? ` **Instead:** ${w.instead}` : ""}`),
    "",
    ...(c.composition?.length ? ["## Composition", ...c.composition.map((x) => `- ${x}`), ""] : []),
    "## Props",
    propsTable(c.props),
    ...(c.extends.length ? ["", `Also accepts: ${c.extends.map((e) => `\`${e}\``).join(", ")}.`] : []),
    "",
    "## Accessibility",
    ...c.a11y.map((a) => `- ${a}`),
    "",
    "## Examples",
    ...c.examples.flatMap((e) => [`### ${e.title}`, "```tsx", e.code, "```", ""]),
    ...(c.related?.length ? [`Related: ${c.related.join(", ")}`, ""] : []),
  ].join("\n");
}

export function tokensMarkdown(m: Manifest, category?: string): string {
  const list = category ? m.tokens.filter((t) => t.path.startsWith(`${category}.`)) : m.tokens;
  return [
    "| CSS variable | Value | Use for |",
    "| --- | --- | --- |",
    ...list.map((t) => `| \`var(${t.cssVar})\` | \`${t.value}\` | ${t.description ?? ""} |`),
  ].join("\n");
}

/** Short index in the llms.txt convention: what exists and where to read more. */
export function llmsTxt(m: Manifest): string {
  return [
    `# ${m.system} design system`,
    "",
    `> General-purpose React component library for product, content and commerce UI. Build UI only from these components and tokens. Source hash ${m.sourceHash}.`,
    "",
    "## Setup",
    ...m.setup.map((s) => `- ${s}`),
    "",
    "## Rules",
    ...m.rules.map((r) => `- ${r}`),
    "",
    "## Components",
    ...m.components.map((c) => `- [${c.name}](components/${c.name}.md): ${c.summary}`),
    "",
    "## Tokens",
    "- [Semantic tokens](tokens.md): colour, space, radius, font and shadow CSS variables.",
    "",
  ].join("\n");
}

/** Everything in one file, for agents that take docs as context instead of calling tools. */
export function llmsFullTxt(m: Manifest): string {
  return [llmsTxt(m), ...m.components.map(componentMarkdown), "# Tokens", "", tokensMarkdown(m), ""].join("\n\n");
}
