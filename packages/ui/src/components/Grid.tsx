import type { ReactNode } from "react";
import { cx, space, type Space } from "../internal.ts";

export interface GridProps {
  /** Fixed number of columns. Omit to fit as many columns as `minColumnWidth` allows. */
  columns?: 2 | 3 | 4 | 5 | 6;
  /** Minimum column width in px, used when `columns` is omitted. */
  minColumnWidth?: number;
  /** Gap between cells, as a space token step. */
  gap?: Space;
  /** Use "ul" when the items are a list (wrap each child in <li>). */
  as?: "div" | "ul" | "section";
  className?: string;
  children?: ReactNode;
}

export function Grid({ columns, minColumnWidth = 160, gap = 4, as: Tag = "div", className, children }: GridProps) {
  const gridTemplateColumns = columns
    ? `repeat(${columns}, minmax(0, 1fr))`
    : `repeat(auto-fill, minmax(min(100%, ${minColumnWidth}px), 1fr))`;
  return (
    <Tag className={cx("gija-grid", className)} style={{ gridTemplateColumns, gap: space(gap) }}>
      {children}
    </Tag>
  );
}
