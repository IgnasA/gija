import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Card",
  summary: "Bordered surface that groups related content (order summary, seller info, settings section).",
  category: "display",
  whenToUse: ["Grouping a block of related content that should read as one unit."],
  whenNotToUse: [
    { rule: "Do not build item/listing tiles from Card.", instead: "Use ItemCard, which encodes the listing layout." },
    { rule: "Do not nest Cards inside Cards.", instead: "Use a Stack with gap inside a single Card, or Card surface=\"subtle\" for an inset." },
  ],
  composition: ["Put a Stack inside the Card to space its contents; Card only provides the surface and padding."],
  a11y: ["If interactive, render as=\"a\" or put a single link inside; don't attach onClick to a div."],
  examples: [
    {
      title: "Order summary",
      code: `<Card>
  <Stack gap={3}>
    <Text as="h2" variant="title">Order summary</Text>
    <Stack direction="row" justify="between">
      <Text>Item</Text>
      <Text weight="medium">€24.00</Text>
    </Stack>
  </Stack>
</Card>`,
    },
  ],
  related: ["Stack", "ItemCard"],
};
