/**
 * A "condition" is what the agent is given to work with. Comparing conditions answers the real
 * question: which way of exposing the design system to agents produces the best UI, at what cost?
 */
import { buildManifest, llmsFullTxt, type Manifest } from "@gija/docs";
import * as ui from "@gija/ui";
import type { Task } from "./types.ts";

let cached: Manifest | undefined;
const manifest = () => (cached ??= buildManifest());

const OUTPUT_CONTRACT = `Output contract:
- Reply with exactly one \`\`\`tsx code block containing a complete module.
- The module default-exports a React component that takes no props and renders the requested UI with realistic sample data.
- Do not import CSS; styles are already loaded. Use images at paths like "/images/item-1.jpg".
- Local state with useState is fine. Overlays (dialogs) must render open.`;

const BASE = (brief: Task["brief"] = "marketplace") =>
  `You are a senior product engineer at a ${brief === "general" ? "software company" : "second-hand fashion marketplace"}. You build React + TypeScript UI using the company's design system, Gija, published as "@gija/ui".`;

export interface Condition {
  name: string;
  description: string;
  system: (brief?: Task["brief"]) => string;
  /** When true the agent gets the Gija MCP tools. */
  mcp: boolean;
}

export const conditions: Record<string, Condition> = {
  // What an agent sees with no investment in docs: just the export names (e.g. from autocomplete).
  "exports-only": {
    name: "exports-only",
    description: "Only the list of exported component names.",
    mcp: false,
    system: (brief) => `${BASE(brief)}\n\n"@gija/ui" exports: ${Object.keys(ui).join(", ")}.\n\n${OUTPUT_CONTRACT}`,
  },
  // All docs pasted into context: simple, but costs tokens on every request.
  "llms-full": {
    name: "llms-full",
    description: "Full generated docs (llms-full.txt) in the system prompt.",
    mcp: false,
    system: (brief) => `${BASE(brief)}\n\nHere is the complete Gija documentation:\n\n<docs>\n${llmsFullTxt(manifest())}\n</docs>\n\n${OUTPUT_CONTRACT}`,
  },
  // Agent pulls what it needs and validates its own output.
  mcp: {
    name: "mcp",
    description: "Gija MCP tools (list/get/tokens/search/validate).",
    mcp: true,
    system: (brief) =>
      `${BASE(brief)}\n\nYou have tools from the Gija MCP server. Look up every component you use with get_component before writing code, and call validate_code on your complete file, fixing all errors, before your final answer.\n\n${OUTPUT_CONTRACT}`,
  },
};
