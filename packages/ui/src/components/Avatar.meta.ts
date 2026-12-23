import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Avatar",
  summary: "Round photo or initials for a person or organisation.",
  category: "display",
  whenToUse: ["Next to a name, in comments and member lists."],
  whenNotToUse: [
    { rule: "Do not use for product photos.", instead: "Use ItemCard or Figure." },
  ],
  composition: [
    "Put it in a row Stack with the name, align=\"center\", and set `decorative`.",
  ],
  a11y: [
    "Uses `name` as its text alternative; set `decorative` when the name is visible beside it.",
  ],
  examples: [
    { title: "With a name", code: `<Stack direction="row" gap={2} align="center"><Avatar name="Ona Petraitė" decorative /><Text>Ona Petraitė</Text></Stack>` },
  ],
  related: ["Stack", "Text"],
};
