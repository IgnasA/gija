import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Textarea",
  summary: "Labelled multi-line text field with hint and error support.",
  category: "form",
  whenToUse: ["Free text longer than a line: descriptions, comments, messages."],
  whenNotToUse: [
    { rule: "Do not use for a single line of text.", instead: "Use Input." },
  ],
  composition: [
    "Stack with other fields at gap={4}. Set `rows` to the length you expect.",
  ],
  a11y: [
    "`label` is required.",
    "Pass `error` for problems; it sets aria-invalid and aria-describedby.",
  ],
  examples: [
    { title: "Message", code: `<Textarea label="Message" rows={5} hint="We reply within one working day." />` },
  ],
  replacesElements: ["textarea"],
  related: ["Input"],
};
