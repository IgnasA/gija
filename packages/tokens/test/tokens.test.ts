import { describe, expect, it } from "vitest";
import { semanticTokens, tokenByPath, toCss } from "../src/index.ts";

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const v = (p: string) => String(tokenByPath.get(p)!.value);

describe("tokens", () => {
  it("resolves references to concrete values", () => {
    expect(v("color.action.primary")).toMatch(/^#/);
  });
  it("emits semantic tokens as var() references to primitives", () => {
    expect(toCss()).toContain("--gija-color-action-primary: var(--gija-palette-rust-600);");
  });
  it("only exposes semantic tokens to product code", () => {
    expect(semanticTokens.every((t) => !t.path.startsWith("palette."))).toBe(true);
  });
  // v3: secondary text is used at caption size for metadata and hints, so hold it to AAA (7:1) on canvas.
  it("keeps small secondary text at AAA contrast on canvas", () => {
    expect(contrast(v("color.text.secondary"), v("color.bg.canvas"))).toBeGreaterThanOrEqual(7);
  });
  it("keeps muted (sold) text readable at AA but lighter than secondary", () => {
    expect(contrast(v("color.text.muted"), v("color.bg.canvas"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v("color.text.muted"), v("color.bg.canvas"))).toBeLessThan(contrast(v("color.text.secondary"), v("color.bg.canvas")));
  });
  it("keeps captions at 13px or larger", () => {
    expect(parseInt(v("font.size.caption"))).toBeGreaterThanOrEqual(13);
  });
  // jsdom can't measure contrast, so it's enforced here, on every pair the components actually use.
  it.each([
    ["color.text.inverse", "color.action.primary"],
    ["color.text.brand", "color.action.secondary"],
    ["color.text.secondary", "color.bg.canvas"],
    ["color.text.secondary", "color.bg.subtle"],
    ["color.status.success-fg", "color.status.success-bg"],
    ["color.status.warning-fg", "color.status.warning-bg"],
    ["color.status.critical-fg", "color.status.critical-bg"],
    ["color.status.neutral-fg", "color.status.neutral-bg"],
    // Strong badges: inverse text on solid fills
    ["color.text.inverse", "color.text.primary"],
    ["color.text.inverse", "color.status.success-fg"],
    ["color.text.inverse", "color.status.warning-fg"],
    ["color.text.inverse", "color.status.critical-fg"],
    // Disabled button
    ["color.status.neutral-fg", "color.bg.muted"],
  ])("%s on %s meets WCAG AA (4.5:1)", (fg, bg) => {
    expect(contrast(v(fg), v(bg))).toBeGreaterThanOrEqual(4.5);
  });
});
