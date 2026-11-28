/** Spawns the server over stdio like a real MCP client would, and calls every tool once. */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

const serverPath = fileURLToPath(new URL("./index.ts", import.meta.url));
const client = new Client({ name: "gija-smoke", version: "0.0.0" });
await client.connect(new StdioClientTransport({ command: "npx", args: ["tsx", serverPath] }));

const { tools } = await client.listTools();
console.log("tools:", tools.map((t) => t.name).join(", "));

const calls: [string, Record<string, unknown>][] = [
  ["list_components", {}],
  ["get_component", { name: "ItemCard" }],
  ["get_tokens", { category: "space" }],
  ["search_docs", { query: "confirm before deleting" }],
  ["validate_code", { code: `import { Button } from "@gija/ui";\nexport default () => <div style={{ padding: 12, color: "#f00" }}><button>Buy</button><Button variant="huge">Go</Button></div>;` }],
];
for (const [name, args] of calls) {
  const res = await client.callTool({ name, arguments: args });
  const body = (res.content as { type: string; text: string }[])[0].text;
  console.log(`\n=== ${name} ===\n${body.split("\n").slice(0, 12).join("\n")}${body.split("\n").length > 12 ? "\n…" : ""}`);
}
await client.close();
