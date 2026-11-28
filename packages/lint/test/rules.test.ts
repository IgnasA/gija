import { describe, expect, it } from "vitest";
import { runRules, typecheck, validate } from "../src/index.ts";

const rules = (code: string) => runRules(code).map((v) => v.rule);

describe("design rules", () => {
  it("passes idiomatic Gija code", () => {
    const code = `import { Button, Stack, Text } from "@gija/ui";
export default () => <Stack gap={4}><Text as="h1" variant="heading">Hi</Text><Button>Go</Button></Stack>;`;
    expect(runRules(code)).toEqual([]);
  });
  it("flags raw elements with the component to use instead", () => {
    const [v] = runRules(`export default () => <button>Buy</button>;`);
    expect(v.rule).toBe("no-raw-element");
    expect(v.fix).toContain("<Button>");
  });
  it("flags hard-coded colours and spacing", () => {
    expect(rules(`export default () => <div style={{ padding: 12, color: "#f00" }} />;`)).toEqual(
      expect.arrayContaining(["no-hardcoded-spacing", "no-hardcoded-color", "no-inline-style"]),
    );
  });
  it("labels radius as radius, not colour, and ignores colourless borders", () => {
    expect(rules(`export default () => <img style={{ borderRadius: 8 }} />;`)).toEqual(["no-inline-style", "no-hardcoded-radius"]);
    expect(rules(`export default () => <hr style={{ border: 0 }} />;`)).toEqual(["no-inline-style"]);
    expect(rules(`export default () => <hr style={{ borderTop: "1px solid grey" }} />;`)).toEqual(["no-inline-style", "no-hardcoded-color"]);
  });
  it("allows token-based inline values but still warns about inline style", () => {
    expect(rules(`export default () => <div style={{ padding: "var(--gija-space-4)" }} />;`)).toEqual(["no-inline-style"]);
  });
  it("catches hallucinated tokens and suggests the closest real one", () => {
    const [v] = runRules(`const c = "var(--gija-color-primary)";`);
    expect(v.rule).toBe("unknown-token");
    expect(v.fix).toContain("--gija-color-");
  });
  it("warns on palette primitives", () => {
    expect(rules(`const c = "var(--gija-palette-rust-600)";`)).toEqual(["primitive-token"]);
  });
  it("blocks other UI libraries, Tailwind and internal classes", () => {
    expect(rules(`import { Button } from "@mui/material";`)).toEqual(["foreign-ui-import"]);
    expect(rules(`export default () => <div className="p-4 flex" />;`)).toEqual(["no-utility-classes"]);
    expect(rules(`export default () => <div className="gija-card" />;`)).toEqual(["no-internal-classes"]);
  });
  it("flags imports that @gija/ui doesn't export", () => {
    expect(rules(`import { DataTable } from "@gija/ui";`)).toEqual(["unknown-component"]);
  });
});

describe("typecheck", () => {
  it("accepts valid usage", () => {
    expect(typecheck(`import { Button } from "@gija/ui";\nexport default () => <Button variant="secondary">Ok</Button>;`)).toEqual([]);
  });
  it("rejects hallucinated props with the real alternatives", () => {
    const [e] = typecheck(`import { Modal } from "@gija/ui";\nexport default () => <Modal isOpen onClose={() => {}} title="x" />;`);
    expect(e.message).toMatch(/isOpen/);
  });
  it("requires a label on Input", () => {
    expect(typecheck(`import { Input } from "@gija/ui";\nexport default () => <Input placeholder="Price" />;`).length).toBeGreaterThan(0);
  });
  it("validate() combines both", () => {
    const r = validate(`import { Button } from "@gija/ui";\nexport default () => <button style={{ margin: 8 }}><Button variant="huge">x</Button></button>;`);
    expect(r.ok).toBe(false);
    expect(r.typeErrors.length).toBe(1);
    expect(r.errors).toBeGreaterThanOrEqual(2);
  });
});

describe("v2 component APIs", () => {
  it("types Stack's attributes from `as` (form gets a typed onSubmit)", () => {
    const code = `import type { FormEvent } from "react";
import { Stack } from "@gija/ui";
export default () => <Stack as="form" gap={4} onSubmit={(e: FormEvent<HTMLFormElement>) => e.preventDefault()} />;`;
    expect(typecheck(code)).toEqual([]);
  });
  it("still rejects attributes the element doesn't have", () => {
    expect(typecheck(`import { Stack } from "@gija/ui";\nexport default () => <Stack as="section" href="/x" />;`).length).toBeGreaterThan(0);
  });
  it("accepts Button loadingLabel", () => {
    expect(typecheck(`import { Button } from "@gija/ui";\nexport default () => <Button loading loadingLabel="Uploading…">Upload</Button>;`)).toEqual([]);
  });
  it("accepts ItemCard status and headingLevel, and Grid", () => {
    const code = `import { Grid, ItemCard } from "@gija/ui";
export default () => <Grid columns={3}><ItemCard title="Shirt" price={10} imageSrc="/a.jpg" imageAlt="Shirt" status="sold" headingLevel={2} /></Grid>;`;
    expect(typecheck(code)).toEqual([]);
  });
});
