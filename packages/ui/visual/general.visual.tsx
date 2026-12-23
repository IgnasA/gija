import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";
import { Alert, Avatar, Breadcrumbs, Button, Checkbox, Disclosure, Progress, RadioGroup, Select, Stack, Switch, Table, Tabs, Text, Textarea } from "@gija/ui";
import { mount, placeholder } from "./render.tsx";
import { Showcase } from "./showcase.tsx";

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const country = [{ value: "lt", label: "Lithuania" }, { value: "lv", label: "Latvia" }];

const fields = (
  <Stack gap={4}>
    <Textarea label="Message" rows={3} hint="We reply within one working day." defaultValue="Hello" />
    <Textarea label="Notes" rows={2} error="Add a note" />
    <Select label="Country" placeholder="Choose a country" options={country} />
    <Select label="Country" options={country} defaultValue="lv" error="Not available here" />
    <Select label="Country" options={country} disabled />
  </Stack>
);
const choices = (
  <Stack gap={4}>
    <Checkbox label="Email me product updates" hint="At most once a month." defaultChecked />
    <Checkbox label="I accept the terms" error="Accept the terms to continue" />
    <Checkbox label="Unavailable" disabled />
    <RadioGroup label="Who can see this?" defaultValue="team" error="Pick one" options={[{ value: "team", label: "My team" }, { value: "all", label: "Everyone", hint: "Including guests" }, { value: "none", label: "Nobody", disabled: true }]} />
    <Switch label="Notifications" hint="Mentions and replies" defaultChecked />
    <Switch label="Weekly summary" />
    <Switch label="Locked by your admin" disabled />
  </Stack>
);
const feedback = (
  <Stack gap={3}>
    <Alert title="Scheduled maintenance">Sunday, 02:00 to 03:00.</Alert>
    <Alert tone="success" title="Saved" />
    <Alert tone="warning" title="Storage almost full">You have used 9 of 10 GB.</Alert>
    <Alert tone="critical" title="Payment failed" action={<Button size="sm" variant="secondary">Try again</Button>}>Your card was declined.</Alert>
    <Progress label="Uploading" value={3} max={8} valueLabel="3 of 8 files" />
    <Progress label="Preparing" />
  </Stack>
);
const content = (
  <Stack gap={6}>
    <Breadcrumbs items={[{ label: "Home", href: "#h" }, { label: "Settings", href: "#s" }, { label: "Billing" }]} />
    <Tabs label="Project" defaultTab="b" items={[{ id: "a", label: "Overview", content: "A" }, { id: "b", label: "Activity", content: <Text>Two changes today.</Text> }]} />
    <Table caption="Invoices" columns={[{ key: "no", header: "Number" }, { key: "status", header: "Status" }, { key: "total", header: "Total", align: "end" }]} rows={[{ id: "1", no: "2026-014", status: "Paid", total: "€120.00" }, { id: "2", no: "2026-015", status: "Due", total: "€1,080.00" }]} />
    <Table caption="Refunds" columns={[{ key: "no", header: "Number" }, { key: "total", header: "Total", align: "end" }]} rows={[]} empty="No refunds yet" />
    <div>
      <Disclosure summary="Can I change plans later?" defaultOpen><Text>Yes, at any time.</Text></Disclosure>
      <Disclosure summary="Do you offer refunds?"><Text>Within 30 days.</Text></Disclosure>
    </div>
    <Stack direction="row" gap={3} align="center">
      <Avatar name="Ona Petraite" size="sm" />
      <Avatar name="Ona Petraite" />
      <Avatar name="Gija" size="lg" />
      <Avatar name="Photo" size="lg" src={placeholder("avatar", "#B9C4B0")} />
    </Stack>
  </Stack>
);

const scenes = { "form-fields": fields, "form-choices": choices, feedback, content };

for (const [name, node] of Object.entries(scenes)) {
  test(`${name} looks right`, async ({ page }) => {
    await expect(await mount(page, node, { width: 440 })).toHaveScreenshot(`${name}.png`);
  });
}

test("showcase screen looks right", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await expect(await mount(page, <Showcase />, { width: 1068 })).toHaveScreenshot("showcase.png");
});

for (const [name, node] of Object.entries({ ...scenes, showcase: <Showcase /> })) {
  test(`${name} has no axe violations`, async ({ page }) => {
    await mount(page, <main>{node}</main>, { width: 760 });
    await page.evaluate(axeSource);
    const violations = await page.evaluate(async () => {
      const { violations } = await (window as unknown as { axe: { run(o: object): Promise<{ violations: { id: string; nodes: { html: string }[] }[] }> } }).axe.run({
        rules: { "page-has-heading-one": { enabled: false }, "document-title": { enabled: false } },
      });
      return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`);
    });
    expect(violations).toEqual([]);
  });
}

test("no scene overflows a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const node of [...Object.values(scenes), <Showcase />]) {
    await mount(page, node, { width: 288 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
