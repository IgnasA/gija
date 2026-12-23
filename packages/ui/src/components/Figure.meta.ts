import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Figure",
  summary: "A framed, full-width image such as a screenshot or size chart, with an optional caption.",
  category: "display",
  whenToUse: ["Images that belong to the content: screenshots, size charts, measurement guides."],
  whenNotToUse: [{ rule: "Do not use Figure for listing photos in a grid.", instead: "Use ItemCard; it crops, labels and links the photo." }],
  composition: ["Place it in a column Stack with the text it illustrates; it fills the width it is given."],
  a11y: ["`alt` describes the image; `caption` adds context and must not repeat it."],
  examples: [
    {
      title: "Size chart",
      code: `<Figure src="/size-chart.png" alt="Chest and length measurements for sizes S to XL" width={1200} height={600} caption="Measured flat, in centimetres." />`,
    },
  ],
  related: ["ItemCard", "Stack"],
};
