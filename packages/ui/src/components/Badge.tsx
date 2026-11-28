import type { ReactNode } from "react";
import { cx } from "../internal.ts";

export interface BadgeProps {
  /** Semantic meaning, which drives colour. */
  tone?: "neutral" | "success" | "warning" | "critical" | "brand";
  /** Short label, 1–3 words. */
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return <span className={cx("gija-badge", `gija-badge--${tone}`, className)}>{children}</span>;
}
