import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Breadcrumbs",
  summary: "Shows where the page sits in the hierarchy, with links back up.",
  category: "navigation",
  whenToUse: ["Pages two or more levels deep."],
  whenNotToUse: [
    { rule: "Do not use on top-level pages or for step-by-step flows.", instead: "Leave it out; use Progress for flows." },
  ],
  composition: [
    "Place above the page heading. With a router pass `linkAs`.",
  ],
  a11y: [
    "A labelled nav; the last item is marked as the current page.",
  ],
  examples: [
    { title: "Settings page", code: `<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing" }]} />` },
  ],
  related: ["Link"],
};
