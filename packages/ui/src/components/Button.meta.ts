import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Button",
  summary: "Triggers an action. Variants express emphasis: primary, secondary, ghost, critical, inline.",
  category: "action",
  whenToUse: ["Submitting forms, confirming dialogs, starting a flow (Buy now, Make an offer, Upload)."],
  whenNotToUse: [
    { rule: "Do not use raw <button> elements.", instead: "Use Button; it handles focus rings, loading and disabled states." },
    { rule: "Do not use Button for navigation to another page.", instead: "Use Link." },
    { rule: "Do not place two primary buttons side by side.", instead: "Pair one primary with one secondary or ghost." },
  ],
  composition: [
    "Group buttons in a Stack direction=\"row\" gap={2}; the primary action goes last (rightmost).",
    "variant=\"inline\" is for a small action inside running text; put it inside Text.",
    "In modal footers and mobile CTAs use fullWidth.",
  ],
  a11y: [
    "Label must describe the action (\"Buy now\", not \"Click here\").",
    "Icon-only buttons are not supported yet; always include a text label.",
    "Use `loading` instead of disabling during async work so screen readers announce busy state.",
    "Pair `loading` with `loadingLabel` naming the action in progress (\"Uploading…\", \"Sending offer…\").",
  ],
  examples: [
    {
      title: "Primary + secondary pair",
      code: `<Stack direction="row" gap={2} justify="end">
  <Button variant="secondary">Make an offer</Button>
  <Button>Buy now</Button>
</Stack>`,
    },
    { title: "Async submit", code: `<Button type="submit" loading={isSaving} loadingLabel="Uploading…" fullWidth>Upload item</Button>` },
  ],
  replacesElements: ["button"],
  related: ["Link", "Modal", "Stack"],
};
