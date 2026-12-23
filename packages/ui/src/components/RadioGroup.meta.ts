import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "RadioGroup",
  summary: "Pick exactly one of a few visible options.",
  category: "form",
  whenToUse: ["2 to 5 options worth comparing side by side: plan, delivery method, visibility."],
  whenNotToUse: [
    { rule: "Do not use for long lists.", instead: "Use Select." },
    { rule: "Do not use for a yes/no answer.", instead: "Use Checkbox." },
  ],
  composition: [
    "Give a sensible `defaultValue` when there is one.",
    "`onValueChange` receives the value, not the event.",
  ],
  a11y: [
    "Rendered as a fieldset with the label as its legend; arrow keys move between options.",
  ],
  examples: [
    { title: "Visibility", code: `<RadioGroup label="Who can see this?" defaultValue="team" options={[{ value: "team", label: "My team" }, { value: "all", label: "Everyone", hint: "Including guests" }]} />` },
  ],
  related: ["Select", "Checkbox"],
};
