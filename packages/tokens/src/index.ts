import raw from "./tokens.json" with { type: "json" };

export type TokenType = "color" | "dimension" | "fontFamily" | "fontWeight" | "number" | "shadow";

export interface Token {
  /** Dot path, e.g. `color.action.primary` */
  path: string;
  /** CSS custom property, e.g. `--gija-color-action-primary` */
  cssVar: string;
  type: TokenType;
  /** Fully resolved value (references followed). */
  value: string | number;
  /** The authored value, which may be a `{reference}`. */
  rawValue: string | number;
  description?: string;
  /** Primitive palette tokens exist for theming only; product code must not use them. */
  primitive: boolean;
}

type Node = { [key: string]: unknown };
const isToken = (n: unknown): n is { $value: string | number; $type: TokenType; $description?: string } =>
  typeof n === "object" && n !== null && "$value" in n;

function walk(node: Node, prefix: string[], out: Map<string, Omit<Token, "value">>) {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    const path = [...prefix, key];
    if (isToken(child)) {
      out.set(path.join("."), {
        path: path.join("."),
        cssVar: `--gija-${path.join("-")}`,
        type: child.$type,
        rawValue: child.$value,
        description: child.$description,
        primitive: path[0] === "palette",
      });
    } else if (typeof child === "object" && child !== null) {
      walk(child as Node, path, out);
    }
  }
}

function resolve(value: string | number, all: Map<string, Omit<Token, "value">>, seen: string[] = []): string | number {
  if (typeof value !== "string") return value;
  const ref = /^\{(.+)\}$/.exec(value);
  if (!ref) return value;
  const target = all.get(ref[1]);
  if (!target) throw new Error(`Unknown token reference ${value}`);
  if (seen.includes(target.path)) throw new Error(`Circular token reference: ${[...seen, target.path].join(" -> ")}`);
  return resolve(target.rawValue, all, [...seen, target.path]);
}

function build(): Token[] {
  const flat = new Map<string, Omit<Token, "value">>();
  walk(raw as Node, [], flat);
  return [...flat.values()].map((t) => ({ ...t, value: resolve(t.rawValue, flat) }));
}

export const tokens: Token[] = build();
export const tokenByVar = new Map(tokens.map((t) => [t.cssVar, t]));
export const tokenByPath = new Map(tokens.map((t) => [t.path, t]));

/** Semantic tokens only: what product code (and agents) should use. */
export const semanticTokens = tokens.filter((t) => !t.primitive);

/** CSS custom properties for every token. Semantic tokens point at primitives via var(). */
export function toCss(): string {
  const lines = tokens.map((t) => {
    const ref = typeof t.rawValue === "string" ? /^\{(.+)\}$/.exec(t.rawValue) : null;
    const value = ref ? `var(${tokenByPath.get(ref[1])!.cssVar})` : String(t.value);
    return `  ${t.cssVar}: ${value};`;
  });
  return `/* Generated from tokens.json — do not edit by hand. */\n:root {\n${lines.join("\n")}\n}\n`;
}
