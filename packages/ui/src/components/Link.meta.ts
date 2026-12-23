import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Link",
  summary: "Navigates to another page or site, inline in text or on its own.",
  category: "action",
  whenToUse: ["Any navigation: another page, a section of this page, an external site, a mailto address."],
  whenNotToUse: [
    { rule: "Do not use Link for actions that change something on the page.", instead: "Use Button, with variant=\"inline\" inside a sentence." },
    { rule: "Do not wrap an ItemCard in a Link.", instead: "Use ItemCard `href`; the whole card becomes clickable." },
  ],
  composition: [
    "Link inherits its font and size, so put it inside Text to set the type.",
    "With a client-side router pass the router's link as `as`, e.g. as={NextLink}.",
    "Use underline=\"hover\" only where position already says it is a link (navigation, breadcrumbs).",
  ],
  a11y: [
    "The label must make sense out of context (\"Shipping policy\", not \"Click here\").",
    "Repeated labels (several \"Source\" links) need an aria-label that starts with the visible label.",
    "The ↗ from `external` is hidden from screen readers.",
  ],
  examples: [
    { title: "In running text", code: `<Text>Read the <Link href="/help/shipping">shipping policy</Link> before you send the parcel.</Text>` },
    { title: "Leaving the site", code: `<Text><Link href="https://example.com/tracking" external>Track the parcel</Link></Text>` },
  ],
  related: ["Button", "Text"],
};
