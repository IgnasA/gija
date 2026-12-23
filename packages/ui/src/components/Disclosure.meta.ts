import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Disclosure",
  summary: "One line that expands to show more.",
  category: "display",
  whenToUse: ["Secondary detail most people skip: FAQs, advanced options."],
  whenNotToUse: [
    { rule: "Do not hide anything needed to finish the task.", instead: "Show it." },
    { rule: "Do not use to switch between equal views.", instead: "Use Tabs." },
  ],
  composition: [
    "Stack several for an FAQ; give them the same `name` to keep only one open.",
  ],
  a11y: [
    "Built on details/summary, so keyboard use and find-in-page work.",
  ],
  examples: [
    { title: "FAQ entry", code: `<Disclosure summary="Can I change plans later?"><Text>Yes, at any time.</Text></Disclosure>` },
  ],
  replacesElements: ["details"],
  related: ["Tabs"],
};
