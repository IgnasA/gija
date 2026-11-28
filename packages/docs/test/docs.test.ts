import { describe, expect, it } from "vitest";
import { buildManifest } from "../src/index.ts";

const m = buildManifest();

describe("generated docs", () => {
  it("documents every component with props from its types", () => {
    for (const c of m.components) expect(c.props.length, c.name).toBeGreaterThan(0);
  });
  it("reads defaults from the function signature", () => {
    const variant = m.components.find((c) => c.name === "Button")!.props.find((p) => p.name === "variant")!;
    expect(variant.default).toBe('"primary"');
  });
  it("marks required props from the types", () => {
    const label = m.components.find((c) => c.name === "Input")!.props.find((p) => p.name === "label")!;
    expect(label.required).toBe(true);
  });
  it("gives every 'when not to use' rule an alternative", () => {
    for (const c of m.components) for (const r of c.whenNotToUse) expect(r.instead, `${c.name}: ${r.rule}`).toBeTruthy();
  });
});
