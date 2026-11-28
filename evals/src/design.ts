/**
 * A "design version" is the UI + tokens packages at some git ref. Rendering the *same* saved agent
 * code against two design versions isolates a design change from generation noise.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

export interface DesignVersion {
  /** Human label, e.g. "main~1 (7dfa882)" or "working tree". */
  label: string;
  /** Directory containing `ui/` and `tokens/` package folders. */
  packagesDir: string;
}

export const currentDesign: DesignVersion = { label: "working tree", packagesDir: join(repoRoot, "packages") };

/** Extracts packages/ui and packages/tokens at `ref` (cached by commit) without touching the working tree. */
export function designAtRef(ref: string): DesignVersion {
  const sha = execFileSync("git", ["rev-parse", "--verify", `${ref}^{commit}`], { cwd: repoRoot, encoding: "utf8" }).trim();
  // Kept inside the repo so `react` and friends resolve from the repo's node_modules.
  const dir = join(repoRoot, "evals", ".ab", sha.slice(0, 12));
  if (!existsSync(join(dir, "packages", "ui", "src", "index.ts"))) {
    mkdirSync(dir, { recursive: true });
    const archive = execFileSync("git", ["archive", sha, "packages/ui", "packages/tokens"], { cwd: repoRoot, maxBuffer: 64 * 1024 * 1024 });
    execFileSync("tar", ["-x", "-C", dir], { input: archive });
  }
  return { label: `${ref} (${sha.slice(0, 7)})`, packagesDir: join(dir, "packages") };
}

const cssCache = new Map<string, string>();

/** Token CSS variables + component styles for a design version. */
export async function designCss(d: DesignVersion): Promise<string> {
  const cached = cssCache.get(d.packagesDir);
  if (cached) return cached;
  const tokens = (await import(pathToFileURL(join(d.packagesDir, "tokens", "src", "index.ts")).href)) as { toCss: () => string };
  const css = tokens.toCss() + readFileSync(join(d.packagesDir, "ui", "src", "styles.css"), "utf8");
  cssCache.set(d.packagesDir, css);
  return css;
}
