import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Text",
  summary: "All typography: headings, body copy, captions and metadata, with semantic tone colours.",
  category: "typography",
  whenToUse: ["Every piece of visible text that is not inside another component's own props (e.g. Button label, Badge)."],
  whenNotToUse: [
    { rule: "Do not use raw h1–h6, p or span with custom font sizes or colours.", instead: "Use Text with `variant`, `tone` and `as`." },
    { rule: "Do not pick a variant for its size alone when the element is a heading.", instead: "Set `as=\"h2\"` (etc.) for headings and choose variant for size." },
  ],
  composition: [
    "One `heading` per page. Section titles use `title` as h2/h3.",
    "On a landing page `display` replaces `heading` as the h1; never use both.",
    "variant=\"code\" is for technical strings: IDs, versions, token names.",
    "Metadata under a title (brand, size, timestamps) uses variant=\"caption\" tone=\"secondary\".",
  ],
  a11y: [
    "Heading levels must not skip (h1 → h3).",
    "tone=\"secondary\" meets 4.5:1 on canvas and subtle backgrounds; do not put it on brand colours.",
  ],
  examples: [
    { title: "Page heading", code: `<Text as="h1" variant="heading">Sell an item</Text>` },
    { title: "Metadata line", code: `<Text variant="caption" tone="secondary">Levi's · M · Very good</Text>` },
  ],
  replacesElements: ["h1", "h2", "h3", "h4", "h5", "h6", "p"],
  related: ["Link", "Stack"],
};
