import type { ReactNode } from "react";
import { cx } from "../internal.ts";

export interface AlertProps {
  /** Meaning, which drives colour. */
  tone?: "neutral" | "success" | "warning" | "critical";
  /** Short statement of what happened. */
  title: string;
  /** What it means or what to do next. */
  children?: ReactNode;
  /** One action, usually a small Button or a Link. */
  action?: ReactNode;
  /** Announce to screen readers. Set it when the alert appears after an action, not when it is there on load. */
  live?: boolean;
  className?: string;
}

export function Alert({ tone = "neutral", title, children, action, live = false, className }: AlertProps) {
  return (
    <div className={cx("gija-alert", `gija-alert--${tone}`, className)} role={live ? (tone === "critical" ? "alert" : "status") : undefined}>
      <div className="gija-alert__text">
        <strong className="gija-alert__title">{title}</strong>
        {children && <div>{children}</div>}
      </div>
      {action && <div className="gija-alert__action">{action}</div>}
    </div>
  );
}
