/**
 * Builds @gija/ui as a standalone package other repos can install: compiled JS + types, one
 * stylesheet with the tokens included, no workspace dependencies. Files are compiled one by one
 * (not bundled) so "use client" stays on the components that need it.
 *
 *   npm run package     → dist/gija-ui-<version>.tgz
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { toCss } from "@gija/tokens";

const uiDir = fileURLToPath(new URL(".", import.meta.url));
const repo = join(uiDir, "..", "..");
const out = join(uiDir, "dist", "package");
const { version, peerDependencies } = JSON.parse(readFileSync(join(uiDir, "package.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
execFileSync(process.execPath, [join(repo, "node_modules/typescript/bin/tsc"), "-p", join(uiDir, "tsconfig.build.json")], { stdio: "inherit" });

writeFileSync(join(out, "styles.css"), toCss() + "\n" + readFileSync(join(uiDir, "src/styles.css"), "utf8"));
writeFileSync(join(out, "README.md"), readFileSync(join(uiDir, "README.md"), "utf8"));
writeFileSync(
  join(out, "package.json"),
  JSON.stringify(
    {
      name: "@gija/ui",
      version,
      description: "React components from the Gija design system, with tokens included.",
      repository: { type: "git", url: "git+https://github.com/IgnasA/gija.git", directory: "packages/ui" },
      type: "module",
      sideEffects: ["*.css"],
      exports: { ".": { types: "./dist/index.d.ts", default: "./dist/index.js" }, "./styles.css": "./styles.css" },
      peerDependencies,
    },
    null,
    2,
  ) + "\n",
);

const dest = join(repo, "dist");
mkdirSync(dest, { recursive: true });
execFileSync("npm", ["pack", out, "--pack-destination", dest, "--silent"], { stdio: "inherit" });
console.log(`Packed dist/gija-ui-${version}.tgz`);
