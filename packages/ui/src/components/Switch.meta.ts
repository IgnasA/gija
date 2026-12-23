import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Switch",
  summary: "Turns one setting on or off, effective immediately.",
  category: "form",
  whenToUse: ["Settings that apply as soon as they are flipped: notifications, dark mode."],
  whenNotToUse: [
    { rule: "Do not use inside a form that needs a Save button.", instead: "Use Checkbox." },
  ],
  composition: [
    "The label sits left and the switch right; stack several with a divided Stack.",
  ],
  a11y: [
    "Exposed as role=\"switch\". Keep the label the same in both states.",
  ],
  examples: [
    { title: "Setting", code: `<Switch label="Email notifications" hint="Mentions and replies" defaultChecked />` },
  ],
  related: ["Checkbox"],
};
