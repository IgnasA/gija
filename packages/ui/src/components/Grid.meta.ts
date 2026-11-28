import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Grid",
  summary: "Two-dimensional grid of equal-width cells: listing feeds, wardrobes, search results.",
  category: "layout",
  whenToUse: ["Laying out repeated items (ItemCards, Cards) in rows and columns."],
  whenNotToUse: [
    { rule: "Do not build grids from Stack wrap with fixed-width wrapper divs.", instead: "Use Grid; cells stay equal width without inline styles." },
    { rule: "Do not use Grid for a single row of actions or a form.", instead: "Use Stack direction=\"row\"." },
  ],
  composition: [
    "Put ItemCards directly inside Grid; no wrapper divs.",
    "For a small known set, pick `columns` that divides the item count evenly (6 items → columns={3}) so the last row isn't left with orphans.",
    "For feeds of unknown length, omit `columns` and let `minColumnWidth` decide.",
  ],
  a11y: ["When the items are semantically a list, use as=\"ul\" and wrap each child in <li>."],
  examples: [
    {
      title: "Wardrobe of six listings",
      code: `<Grid columns={3} gap={4}>
  {items.map((item) => (
    <ItemCard key={item.id} {...item} />
  ))}
</Grid>`,
    },
  ],
  related: ["ItemCard", "Stack"],
};
