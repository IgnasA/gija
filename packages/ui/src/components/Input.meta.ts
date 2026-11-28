import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Input",
  summary: "Labelled single-line text field with hint, error and prefix support.",
  category: "form",
  whenToUse: ["Collecting short text, numbers, emails or prices from a member."],
  whenNotToUse: [
    { rule: "Do not use raw <input> or <label> elements.", instead: "Use Input; it wires label, hint and error to the control for screen readers." },
    { rule: "Do not use the placeholder as the label.", instead: "Always pass `label`; use `hint` for guidance." },
  ],
  composition: [
    "Stack form fields vertically with gap={4}; put the submit Button last with fullWidth on mobile.",
    "For prices, use type=\"number\" inputMode=\"decimal\" prefix=\"€\".",
  ],
  a11y: [
    "`label` is required by the type system.",
    "Pass `error` rather than colouring the border yourself; it sets aria-invalid and aria-describedby.",
  ],
  examples: [
    { title: "Price field", code: `<Input label="Price" type="number" inputMode="decimal" prefix="€" hint="Buyers see this price plus fees." />` },
    { title: "With error", code: `<Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error="Add a title of at least 5 characters" />` },
  ],
  replacesElements: ["input", "label"],
  related: ["Button", "Stack"],
};
