#!/usr/bin/env -S npx tsx
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getComponent, getTokens, listComponents, llmsIndex, manifest, searchDocs, validateCode } from "./tools.ts";

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const readOnly = { readOnlyHint: true, openWorldHint: false };

export function createServer() {
  const server = new McpServer(
    { name: "gija-design-system", version: manifest().version },
    {
      instructions:
        "Gija is the design system for this codebase. Before writing UI: call list_components, then get_component for each component you plan to use. " +
        "After writing code, call validate_code and fix every error before answering.",
    },
  );

  server.registerTool(
    "list_components",
    {
      title: "List components",
      description: "List every Gija UI component with a one-line summary, plus the global rules. Start here before writing any UI.",
      inputSchema: { category: z.enum(["layout", "typography", "action", "form", "navigation", "feedback", "display", "overlay", "commerce"]).optional() },
      annotations: readOnly,
    },
    async ({ category }) => text(listComponents(category)),
  );

  server.registerTool(
    "get_component",
    {
      title: "Get component docs",
      description: "Full docs for one component: props (generated from its TypeScript types), when to use / not use, composition rules, accessibility and examples.",
      inputSchema: { name: z.string().describe("Component name, e.g. Button") },
      annotations: readOnly,
    },
    async ({ name }) => text(getComponent(name)),
  );

  server.registerTool(
    "get_tokens",
    {
      title: "Get design tokens",
      description: "Semantic design tokens as CSS variables. Only needed when no component prop covers your need.",
      inputSchema: { category: z.enum(["color", "space", "radius", "font", "shadow"]).optional() },
      annotations: readOnly,
    },
    async ({ category }) => text(getTokens(category)),
  );

  server.registerTool(
    "search_docs",
    {
      title: "Search docs",
      description: "Find which component or pattern fits a need, e.g. 'confirm before deleting' or 'show a table of invoices'.",
      inputSchema: { query: z.string() },
      annotations: readOnly,
    },
    async ({ query }) => text(searchDocs(query)),
  );

  server.registerTool(
    "validate_code",
    {
      title: "Validate code",
      description:
        "Type-check a TSX module against the real @gija/ui types and run Gija design rules (raw elements, hard-coded colours/spacing, unknown tokens, foreign UI libraries). Returns each problem with a fix.",
      inputSchema: { code: z.string().describe("The complete TSX file") },
      annotations: readOnly,
    },
    async ({ code }) => text(validateCode(code)),
  );

  server.registerResource(
    "llms-txt",
    "gija://llms.txt",
    { title: "Gija llms.txt", description: "Index of the Gija design system", mimeType: "text/markdown" },
    async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: llmsIndex() }] }),
  );

  return server;
}

// Run when executed directly (not when imported by tests).
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("mcp-server/src/index.ts")) {
  manifest(); // build docs once at startup so the first tool call is fast
  await createServer().connect(new StdioServerTransport());
}
