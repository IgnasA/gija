import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { cx, space, type Space } from "../internal.ts";

export interface StackProps extends Omit<HTMLAttributes<HTMLElement>, "style"> {
  /** Layout axis. */
  direction?: "row" | "column";
  /** Gap between children, as a space token step (4 = 16px). */
  gap?: Space;
  /** Inner padding, as a space token step. */
  padding?: Space;
  /** Cross-axis alignment. */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /** Main-axis distribution. */
  justify?: "start" | "center" | "end" | "between";
  /** Allow children to wrap onto multiple lines. */
  wrap?: boolean;
  /** Render as a different element, e.g. "ul", "section", "form". */
  as?: ElementType;
  children?: ReactNode;
}

const justifyMap = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" } as const;
const alignMap = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" } as const;

export function Stack({
  direction = "column",
  gap = 0,
  padding,
  align = "stretch",
  justify = "start",
  wrap = false,
  as: Tag = "div",
  className,
  children,
  ...rest
}: StackProps) {
  const style: CSSProperties = {
    flexDirection: direction,
    gap: space(gap),
    padding: padding === undefined ? undefined : space(padding),
    alignItems: alignMap[align],
    justifyContent: justifyMap[justify],
    flexWrap: wrap ? "wrap" : "nowrap",
  };
  return (
    <Tag className={cx("gija-stack", className)} style={style} {...rest}>
      {children}
    </Tag>
  );
}
