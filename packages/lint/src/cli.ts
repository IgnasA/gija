import { readFileSync } from "node:fs";
import { formatResult, validate } from "./index.ts";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: npm run lint:code -- <file.tsx> [...]");
  process.exit(2);
}
let failed = false;
for (const file of files) {
  const result = validate(readFileSync(file, "utf8"));
  console.log(`\n${file}\n${formatResult(result)}`);
  failed ||= !result.ok;
}
process.exit(failed ? 1 : 0);
