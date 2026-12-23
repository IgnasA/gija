import { JSDOM } from "jsdom";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup as html } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avatar, Breadcrumbs, Checkbox, Progress, RadioGroup, Select, Table, Tabs } from "../src/index.ts";

describe("Tabs", () => {
  let dom: JSDOM;
  beforeEach(() => {
    dom = new JSDOM('<div id="root"></div>');
    vi.stubGlobal("window", dom.window);
    vi.stubGlobal("document", dom.window.document);
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("moves with the arrow keys, wraps, and reports only real changes", async () => {
    const onTabChange = vi.fn();
    const items = ["a", "b", "c"].map((id) => ({ id, label: id, content: `panel ${id}` }));
    const doc = dom.window.document;
    const root = createRoot(doc.getElementById("root")!);
    await act(async () => root.render(<Tabs label="T" items={items} onTabChange={onTabChange} />));
    const selected = () => doc.querySelector('[aria-selected="true"]')!;
    const press = (key: string) => act(async () => void selected().dispatchEvent(new dom.window.KeyboardEvent("keydown", { key, bubbles: true })));

    await press("ArrowLeft");
    expect(selected().textContent).toBe("c");
    expect(doc.activeElement).toBe(selected());
    await press("ArrowRight");
    await press("End");
    await press("Home");
    expect(onTabChange.mock.calls.flat()).toEqual(["c", "a", "c", "a"]);
    expect(doc.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1);

    await act(async () => (selected() as HTMLElement).click());
    expect(onTabChange).toHaveBeenCalledTimes(4);
    await act(async () => root.unmount());
  });
});

it("Select starts on the placeholder unless a value is given", () => {
  const options = [{ value: "a", label: "A" }];
  expect(html(<Select label="S" placeholder="Choose" options={options} />)).toContain('<option value="" disabled="" selected="">Choose');
  expect(html(<Select label="S" placeholder="Choose" options={options} defaultValue="a" />)).toContain('<option value="a" selected="">');
});

it("RadioGroup shares one name and checks the default", () => {
  const out = html(<RadioGroup label="R" name="r" defaultValue="b" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />);
  expect(out.match(/name="r"/g)).toHaveLength(2);
  expect(out).toMatch(/checked="" value="b"|value="b" checked=""/);
});

it("Checkbox links its error to the control", () => {
  expect(html(<Checkbox id="c" label="C" error="Needed" />)).toMatch(/aria-invalid="true" aria-describedby="c-message".*id="c-message"/);
});

it("Progress clamps to 0-100 and leaves the value out when unknown", () => {
  expect(html(<Progress label="P" value={12} max={8} />)).toContain('aria-valuenow="100"');
  expect(html(<Progress label="P" value={0} max={0} />)).toContain('aria-valuenow="0"');
  expect(html(<Progress label="P" />)).not.toContain("aria-valuenow");
});

it("Breadcrumbs marks only the last item as the current page", () => {
  const out = html(<Breadcrumbs items={[{ label: "A", href: "/" }, { label: "B", href: "/b" }]} />);
  expect(out.match(/<a /g)).toHaveLength(1);
  expect(out).toContain('<span aria-current="page">B</span>');
});

it("Table uses the first column as row headers and shows the empty text", () => {
  const columns = [{ key: "a", header: "A" }, { key: "b", header: "B" }];
  expect(html(<Table caption="T" columns={columns} rows={[{ id: "1", a: "x", b: 0 }]} />)).toContain('<th scope="row">x</th><td>0</td>');
  expect(html(<Table caption="T" columns={columns} rows={[]} empty="None" />)).toContain('<td colSpan="2" class="gija-table__empty">None');
});

it("Avatar falls back to initials", () => {
  expect(html(<Avatar name="Ona  van Petraitė" />)).toContain('aria-label="Ona  van Petraitė">OP<');
  expect(html(<Avatar name="" />)).toContain("></span>");
});
