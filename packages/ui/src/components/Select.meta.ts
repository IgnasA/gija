import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Select",
  summary: "Labelled native dropdown for choosing one option from a list.",
  category: "form",
  whenToUse: ["Choosing one of about 6 or more known options: country, category, time zone."],
  whenNotToUse: [
    { rule: "Do not use for 5 options or fewer when there is room.", instead: "Use RadioGroup, which shows every choice." },
    { rule: "Do not use for on/off settings.", instead: "Use Switch or Checkbox." },
  ],
  composition: [
    "Pass choices through `options`; it takes no children.",
    "Use `placeholder` instead of a fake first option.",
  ],
  a11y: [
    "Uses the native control, so keyboard and mobile pickers work.",
    "`label` is required.",
  ],
  examples: [
    { title: "With a placeholder", code: `<Select label="Country" placeholder="Choose a country" options={[{ value: "lt", label: "Lithuania" }, { value: "lv", label: "Latvia" }]} />` },
  ],
  replacesElements: ["select"],
  related: ["RadioGroup", "Input"],
};
