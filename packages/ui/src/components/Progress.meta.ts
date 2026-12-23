import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Progress",
  summary: "Bar showing how far a task has got.",
  category: "feedback",
  whenToUse: ["Uploads, imports and multi-step setup."],
  whenNotToUse: [
    { rule: "Do not use for a button that is waiting.", instead: "Use Button `loading`." },
  ],
  composition: [
    "Leave out `value` only when the amount cannot be known.",
    "Use `valueLabel` for countable things: \"3 of 8 files\".",
  ],
  a11y: [
    "Exposed as role=\"progressbar\" named by `label`.",
  ],
  examples: [
    { title: "Upload", code: `<Progress label="Uploading photos" value={3} max={8} valueLabel="3 of 8 files" />` },
  ],
  replacesElements: ["progress"],
  related: ["Button"],
};
