import type { ComponentPropsWithoutRef, CSSProperties, ElementType, ReactNode } from "react";
import { cx, space, type Space } from "../internal.ts";

export interface StackProps {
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
  /** Draw a line between children (column only). `gap` becomes the space on each side of the line. */
  divided?: boolean;
  /** Allow children to wrap onto multiple lines. */
  wrap?: boolean;
  /** Render as a different element, e.g. "ul", "section", "form". Other props and event handlers are typed for that element. */
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/** Stack's own props plus every attribute of the `as` element (so `as="form"` gets a typed `onSubmit`). */
export type PolymorphicStackProps<T extends ElementType> = StackProps & { as?: T } & Omit<
    ComponentPropsWithoutRef<T>,
    keyof StackProps | "style"
  >;

const justifyMap = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" } as const;
const alignMap = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" } as const;

export function Stack<T extends ElementType = "div">({
  direction = "column",
  gap = 0,
  padding,
  align = "stretch",
  justify = "start",
  divided = false,
  wrap = false,
  as,
  className,
  children,
  ...rest
}: PolymorphicStackProps<T>) {
  const Tag: ElementType = as ?? "div";
  const lines = divided && direction === "column";
  const style: CSSProperties = {
    flexDirection: direction,
    gap: space(lines ? 0 : gap),
    padding: padding === undefined ? undefined : space(padding),
    alignItems: alignMap[align],
    justifyContent: justifyMap[justify],
    flexWrap: wrap ? "wrap" : "nowrap",
  };
  return (
    <Tag className={cx("gija-stack", lines && `gija-stack--divided-${gap}`, className)} style={style} {...rest}>
      {children}
    </Tag>
  );
}
