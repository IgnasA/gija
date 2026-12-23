import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Checkbox",
  summary: "A single yes/no choice, or one of several independent choices, in a form.",
  category: "form",
  whenToUse: ["Agreeing to something, or picking any number of options, saved when the form is submitted."],
  whenNotToUse: [
    { rule: "Do not use for a setting that applies at once.", instead: "Use Switch." },
    { rule: "Do not use when only one of several can be chosen.", instead: "Use RadioGroup." },
  ],
  composition: [
    "Stack related checkboxes at gap={2} under a Text heading.",
  ],
  a11y: [
    "The label states what is true when ticked.",
  ],
  examples: [
    { title: "Consent", code: `<Checkbox label="Email me product updates" hint="At most once a month." />` },
  ],
  related: ["Switch", "RadioGroup"],
};
