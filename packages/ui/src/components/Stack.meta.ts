import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Stack",
  summary: "Flexbox layout primitive: arranges children in a row or column with token-based gap and padding.",
  category: "layout",
  whenToUse: [
    "Any time you need spacing between elements — this is the only sanctioned way to add space in product code.",
    "Building rows of actions, lists of cards, or vertical form layouts.",
  ],
  whenNotToUse: [
    { rule: "Do not add margins or padding with inline styles or custom CSS.", instead: "Wrap elements in a Stack and use `gap` / `padding`." },
    { rule: "Do not use for a 2D grid of item cards.", instead: "Use Grid." },
  ],
  composition: [
    "Nest Stacks: a column Stack of sections, each a row Stack of controls.",
    "Typical gaps: 1–2 inside a component, 3–4 between related elements, 6–8 between sections.",
    "Use justify=\"between\" for a title on the left and an action on the right.",
    "`divided` separates the entries of a list with lines; use it instead of a Card around each entry.",
    "`as` changes the element and its typed attributes: as=\"form\" gives a typed onSubmit, as=\"section\" takes aria-labelledby.",
  ],
  a11y: ["Use `as=\"ul\"` (with children rendered as `li`) when the content is semantically a list."],
  examples: [
    {
      title: "Header row with an action",
      code: `<Stack direction="row" justify="between" align="center">
  <Text as="h2" variant="title">Your projects</Text>
  <Button variant="secondary" size="sm">Edit</Button>
</Stack>`,
    },
  ],
  related: ["Card", "Text"],
};
