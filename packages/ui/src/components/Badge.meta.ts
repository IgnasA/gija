import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Badge",
  summary: "Small non-interactive status label (Sold, Reserved, New with tags, Verified).",
  category: "display",
  whenToUse: ["Showing a status or attribute that should stand out from metadata text."],
  whenNotToUse: [
    { rule: "Do not make badges clickable.", instead: "Use Button variant=\"ghost\" size=\"sm\" for filter chips until a Chip component exists." },
    { rule: "Do not use a badge for long text.", instead: "Use Text variant=\"caption\"." },
  ],
  composition: [
    "Sold/Reserved on listings: use ItemCard `status`, not a Badge.",
    "Use emphasis=\"strong\" only for states that must be seen at a glance; one strong badge per item at most.",
  ],
  a11y: ["Colour is never the only signal; the label text must carry the meaning."],
  examples: [
    { title: "Sold", code: `<Badge tone="critical">Sold</Badge>` },
    { title: "Condition", code: `<Badge tone="success">New with tags</Badge>` },
  ],
  related: ["ItemCard"],
};
