import type { ReactNode } from "react";
import { cx } from "../internal.ts";

export interface BadgeProps {
  /** Semantic meaning, which drives colour. */
  tone?: "neutral" | "success" | "warning" | "critical" | "brand";
  /** `strong` is a solid fill for statuses that must be noticed at a glance (e.g. over photos). */
  emphasis?: "subtle" | "strong";
  /** Short label, 1–3 words. */
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", emphasis = "subtle", children, className }: BadgeProps) {
  return <span className={cx("gija-badge", `gija-badge--${tone}`, emphasis === "strong" && "gija-badge--strong", className)}>{children}</span>;
}
