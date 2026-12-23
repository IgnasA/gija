import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Alert",
  summary: "Inline message about the state of the page or the result of an action.",
  category: "feedback",
  whenToUse: ["Confirming a result, warning about a consequence, or explaining a failure next to where it matters."],
  whenNotToUse: [
    { rule: "Do not use for one invalid field.", instead: "Use the field's `error`." },
    { rule: "Do not use to ask for a decision.", instead: "Use Modal." },
    { rule: "Do not use for a one-word status.", instead: "Use Badge." },
  ],
  composition: [
    "Put it above the content it is about. At most one `action`.",
  ],
  a11y: [
    "Set `live` when it appears after a user action so it is announced; critical alerts interrupt, others wait.",
    "The title carries the meaning; colour only supports it.",
  ],
  examples: [
    { title: "Payment failed", code: `<Alert tone="critical" title="Payment failed" live action={<Button size="sm" variant="secondary">Try again</Button>}>Your card was declined.</Alert>` },
  ],
  related: ["Badge", "Modal"],
};
