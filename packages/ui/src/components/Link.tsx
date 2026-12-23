import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cx } from "../internal.ts";

export interface LinkProps {
  /** Colour role. `inherit` takes the colour of the surrounding text. */
  tone?: "brand" | "primary" | "secondary" | "inherit";
  /** When the underline shows. Keep `always` inside running text. */
  underline?: "always" | "hover";
  /** Adds a decorative ↗ for links that leave the site. */
  external?: boolean;
  /** Render as a router link, e.g. Next.js `Link`. Other props are typed for that element. */
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/** Link's own props plus every attribute of the `as` element (`href` and friends for the default `a`). */
export type PolymorphicLinkProps<T extends ElementType> = LinkProps & { as?: T } & Omit<
    ComponentPropsWithoutRef<T>,
    keyof LinkProps | "style"
  >;

export function Link<T extends ElementType = "a">({
  tone = "brand",
  underline = "always",
  external = false,
  as,
  className,
  children,
  ...rest
}: PolymorphicLinkProps<T>) {
  const Tag: ElementType = as ?? "a";
  return (
    <Tag className={cx("gija-link", `gija-link--${tone}`, underline === "hover" && "gija-link--quiet", className)} {...rest}>
      {children}
      {external && (
        <span className="gija-link__arrow" aria-hidden="true">
          {"\u00a0↗"}
        </span>
      )}
    </Tag>
  );
}
