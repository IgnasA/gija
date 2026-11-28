import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Modal",
  summary: "Blocking dialog for a short, focused task or confirmation (make an offer, confirm delete).",
  category: "overlay",
  whenToUse: ["A decision the member must make before continuing, or a small form that shouldn't leave the page."],
  whenNotToUse: [
    { rule: "Do not use raw <dialog> or a hand-built overlay.", instead: "Use Modal; it handles Escape, scrim click and labelling." },
    { rule: "Do not put long flows (multi-step checkout) in a modal.", instead: "Use a full page." },
  ],
  composition: [
    "Footer holds at most two Buttons in a Stack direction=\"row\" gap={2} justify=\"end\", primary last.",
    "Body content goes in a Stack gap={4}.",
  ],
  a11y: ["`title` is required and becomes the accessible name.", "Return focus to the trigger after closing."],
  examples: [
    {
      title: "Make an offer",
      code: `<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Make an offer"
  footer={
    <Stack direction="row" gap={2} justify="end">
      <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={submit}>Send offer</Button>
    </Stack>
  }
>
  <Input label="Your offer" type="number" inputMode="decimal" prefix="€" />
</Modal>`,
    },
  ],
  replacesElements: ["dialog"],
  related: ["Button", "Input"],
};
