import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx, space, type Space } from "../internal.ts";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "style"> {
  /** Inner padding as a space token step. */
  padding?: Space;
  /** Adds hover elevation. Use when the whole card is clickable. */
  interactive?: boolean;
  /** Surface fill. */
  surface?: "canvas" | "subtle";
  as?: ElementType;
  children?: ReactNode;
}

export function Card({ padding = 4, interactive = false, surface = "canvas", as: Tag = "div", className, children, ...rest }: CardProps) {
  return (
    <Tag
      className={cx("gija-card", `gija-card--${surface}`, interactive && "gija-card--interactive", className)}
      style={{ padding: space(padding) }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
