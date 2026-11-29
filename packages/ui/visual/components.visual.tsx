import { expect, test } from "@playwright/test";
import { Badge, Button, Card, Grid, Input, ItemCard, Modal, Stack, Text } from "@gija/ui";
import { mount, placeholder } from "./render.tsx";

const noop = () => {};

test.describe("Button", () => {
  for (const variant of ["primary", "secondary", "ghost", "critical"] as const) {
    test(`variant ${variant}`, async ({ page }) => {
      const el = await mount(
        page,
        <Stack direction="row" gap={3} align="center">
          <Button variant={variant} size="sm">Small</Button>
          <Button variant={variant} size="md">Medium</Button>
          <Button variant={variant} size="lg">Large</Button>
          <Button variant={variant} disabled>Disabled</Button>
          <Button variant={variant} loading loadingLabel="Saving…">Save</Button>
        </Stack>,
      );
      await expect(el).toHaveScreenshot(`button-${variant}.png`);
    });
  }

  test("icon and full width", async ({ page }) => {
    const el = await mount(
      page,
      <Stack gap={3}>
        <Button iconStart="+">Add item</Button>
        <Button fullWidth variant="secondary">Continue</Button>
      </Stack>,
      { width: 360 },
    );
    await expect(el).toHaveScreenshot("button-icon-full-width.png");
  });
});

test("Badge tones × emphasis", async ({ page }) => {
  const tones = ["neutral", "success", "warning", "critical", "brand"] as const;
  const el = await mount(
    page,
    <Stack gap={3}>
      {(["subtle", "strong"] as const).map((emphasis) => (
        <Stack key={emphasis} direction="row" gap={2}>
          {tones.map((tone) => (
            <Badge key={tone} tone={tone} emphasis={emphasis}>
              {tone}
            </Badge>
          ))}
        </Stack>
      ))}
    </Stack>,
  );
  await expect(el).toHaveScreenshot("badge.png");
});

test.describe("Text", () => {
  test("variants", async ({ page }) => {
    const el = await mount(
      page,
      <Stack gap={2}>
        <Text variant="heading" as="h1">Heading</Text>
        <Text variant="title" as="h2">Title</Text>
        <Text variant="body-lg">Body large</Text>
        <Text variant="body">Body</Text>
        <Text variant="caption">Caption</Text>
        <Text weight="medium">Body medium</Text>
        <Text weight="bold">Body bold</Text>
      </Stack>,
      { width: 400 },
    );
    await expect(el).toHaveScreenshot("text-variants.png");
  });

  test("tones and clamp", async ({ page }) => {
    const el = await mount(
      page,
      <Stack gap={2}>
        <Text tone="primary">Primary text</Text>
        <Text tone="secondary">Secondary text</Text>
        <Text tone="brand">Brand text</Text>
        <Text tone="critical">Critical text</Text>
        <div style={{ background: "var(--gija-color-text-primary)", padding: 8 }}>
          <Text tone="inverse">Inverse text</Text>
        </div>
        <Text maxLines={2}>
          A long description that should be clamped to two lines with an ellipsis so that cards keep a steady height, no
          matter how much the seller wrote about the item.
        </Text>
      </Stack>,
      { width: 320 },
    );
    await expect(el).toHaveScreenshot("text-tones.png");
  });
});

test.describe("ItemCard", () => {
  const base = { title: "Wool overshirt", price: 24.5, brand: "Arket", size: "M", condition: "Very good", imageAlt: "Green wool overshirt, front view" };

  test("statuses", async ({ page }) => {
    const el = await mount(
      page,
      <Grid columns={4} gap={4}>
        <ItemCard {...base} imageSrc={placeholder("available", "#B9C4B0")} status="available" badge={<Badge tone="success">New</Badge>} favourited={false} onFavouriteToggle={noop} />
        <ItemCard {...base} imageSrc={placeholder("favourited", "#C4B9B0")} favourited onFavouriteToggle={noop} />
        <ItemCard {...base} imageSrc={placeholder("reserved", "#B0B9C4")} status="reserved" favourited={false} onFavouriteToggle={noop} />
        <ItemCard {...base} imageSrc={placeholder("sold", "#C4C0B0")} status="sold" favourited onFavouriteToggle={noop} />
      </Grid>,
      { width: 760 },
    );
    await expect(el).toHaveScreenshot("item-card-statuses.png");
  });

  test("long title and link", async ({ page }) => {
    const el = await mount(
      page,
      <ItemCard
        {...base}
        title="Oversized hand-knitted merino wool cardigan with horn buttons"
        price={1250}
        href="#item"
        imageSrc={placeholder("long", "#BFB6C9")}
      />,
      { width: 220 },
    );
    await expect(el).toHaveScreenshot("item-card-long-title.png");
  });
});

test("Input states", async ({ page }) => {
  const el = await mount(
    page,
    <Stack gap={4}>
      <Input id="i1" label="Title" placeholder="e.g. Wool overshirt" />
      <Input id="i2" label="Brand" hint="Optional, helps buyers search" defaultValue="Arket" />
      <Input id="i3" label="Price" prefix="€" error="Enter a price above €1" defaultValue="0" />
      <Input id="i4" label="Size" disabled defaultValue="M" />
    </Stack>,
    { width: 360 },
  );
  await expect(el).toHaveScreenshot("input-states.png");
});

test("Input focused", async ({ page }) => {
  const el = await mount(page, <Input id="focus" label="Search" placeholder="Search items" />, { width: 360 });
  await page.locator("#focus").focus();
  await expect(el).toHaveScreenshot("input-focused.png");
});

test("Card surfaces", async ({ page }) => {
  const el = await mount(
    page,
    <Stack direction="row" gap={4}>
      <Card surface="canvas"><Text>Canvas surface</Text></Card>
      <Card surface="subtle"><Text>Subtle surface</Text></Card>
      <Card interactive padding={6}><Text>Interactive, padding 6</Text></Card>
    </Stack>,
  );
  await expect(el).toHaveScreenshot("card-surfaces.png");
});

test.describe("Grid", () => {
  const cells = (n: number) =>
    Array.from({ length: n }, (_, i) => (
      <Card key={i} surface="subtle" padding={3}>
        <Text variant="caption">Cell {i + 1}</Text>
      </Card>
    ));

  for (const columns of [2, 3, 4, 6] as const) {
    test(`${columns} columns`, async ({ page }) => {
      const el = await mount(page, <Grid columns={columns} gap={3}>{cells(6)}</Grid>, { width: 600 });
      await expect(el).toHaveScreenshot(`grid-${columns}-columns.png`);
    });
  }

  test("auto-fill by min column width", async ({ page }) => {
    const el = await mount(page, <Grid minColumnWidth={140} gap={2}>{cells(7)}</Grid>, { width: 600 });
    await expect(el).toHaveScreenshot("grid-auto-fill.png");
  });
});

test("Stack directions and alignment", async ({ page }) => {
  const box = (label: string, h = 32) => (
    <div style={{ background: "var(--gija-color-bg-subtle)", height: h, padding: "0 8px", display: "flex", alignItems: "center" }}>
      <Text variant="caption">{label}</Text>
    </div>
  );
  const el = await mount(
    page,
    <Stack gap={4}>
      <Stack direction="row" gap={2} align="center">{box("a", 24)}{box("b", 40)}{box("c", 32)}</Stack>
      <Stack direction="row" justify="between">{box("start")}{box("end")}</Stack>
      <Stack gap={1} padding={2}>{box("column 1")}{box("column 2")}</Stack>
    </Stack>,
    { width: 400 },
  );
  await expect(el).toHaveScreenshot("stack.png");
});

test("Modal open", async ({ page }) => {
  await mount(
    page,
    <Modal
      open
      onClose={noop}
      title="Mark as sold?"
      footer={
        <>
          <Button variant="secondary">Cancel</Button>
          <Button>Mark as sold</Button>
        </>
      }
    >
      <Text>The listing will be hidden from search and buyers can no longer message you about it.</Text>
    </Modal>,
  );
  await expect(page).toHaveScreenshot("modal-open.png");
});
