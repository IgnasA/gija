import type { ReactNode } from "react";
import { cx } from "../internal.ts";

export interface DisclosureProps {
  /** Always-visible line that opens and closes the content. */
  summary: string;
  /** Start open. */
  defaultOpen?: boolean;
  /** Give several the same name to allow only one open at a time. */
  name?: string;
  children: ReactNode;
  className?: string;
}

export function Disclosure({ summary, defaultOpen = false, name, children, className }: DisclosureProps) {
  return (
    <details className={cx("gija-disclosure", className)} open={defaultOpen || undefined} name={name}>
      <summary className="gija-disclosure__summary">{summary}</summary>
      <div className="gija-disclosure__content">{children}</div>
    </details>
  );
}
