import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { toCss, tokens } from "./index.ts";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, "tokens.css"), toCss());
console.log(`Wrote ${tokens.length} tokens to ${join(dist, "tokens.css")}`);
