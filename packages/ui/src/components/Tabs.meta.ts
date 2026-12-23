import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Tabs",
  summary: "Switches between views of the same subject without leaving the page.",
  category: "navigation",
  whenToUse: ["2 to 6 parallel views that are not needed at the same time."],
  whenNotToUse: [
    { rule: "Do not use to move between pages.", instead: "Use Link." },
    { rule: "Do not use for steps that must be done in order.", instead: "Show one step at a time with Progress." },
  ],
  composition: [
    "Labels are one or two words. Put the content in `items[].content`.",
  ],
  a11y: [
    "Arrow keys, Home and End move between tabs; Tab moves into the panel.",
    "`label` names the set for screen readers.",
  ],
  examples: [
    { title: "Project views", code: `<Tabs label="Project" items={[{ id: "overview", label: "Overview", content: <Text>Summary</Text> }, { id: "activity", label: "Activity", content: <Text>History</Text> }]} />` },
  ],
  related: ["Disclosure", "Link"],
};
