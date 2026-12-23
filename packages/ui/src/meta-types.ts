/**
 * Agent-facing documentation for a component. Lives next to the component so it
 * changes in the same PR. Props are NOT written here: they are extracted from the
 * component's TypeScript types by @gija/docs, so they can never drift from code.
 */
export interface ComponentMeta {
  name: string;
  /** One sentence. Shown in list_components; write it for an agent choosing between components. */
  summary: string;
  category: "layout" | "typography" | "action" | "form" | "navigation" | "feedback" | "display" | "overlay" | "commerce";
  whenToUse: string[];
  /** Each rule should say what to use instead — agents follow redirects better than prohibitions. */
  whenNotToUse: { rule: string; instead?: string }[];
  /** How this component combines with others (nesting, spacing, ordering). */
  composition?: string[];
  a11y: string[];
  examples: { title: string; code: string }[];
  /** Raw HTML elements this component replaces. Used by the linter. */
  replacesElements?: string[];
  related?: string[];
}
