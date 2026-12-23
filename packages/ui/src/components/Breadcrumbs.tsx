import type { ElementType } from "react";
import { cx } from "../internal.ts";
import { Link } from "./Link.tsx";

export interface BreadcrumbsProps {
  /** Path from the top level to the current page. The last entry is the current page and is not a link. */
  items: { label: string; href?: string }[];
  /** Router link component, e.g. Next.js `Link`. */
  linkAs?: ElementType;
  /** Accessible name of the navigation. */
  label?: string;
  className?: string;
}

export function Breadcrumbs({ items, linkAs, label = "Breadcrumb", className }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={cx("gija-breadcrumbs", className)}>
      <ol className="gija-breadcrumbs__list">
        {items.map((item, i) => {
          const current = i === items.length - 1;
          return (
            <li key={`${i}-${item.label}`} className="gija-breadcrumbs__item">
              {current || !item.href ? (
                <span aria-current={current ? "page" : undefined}>{item.label}</span>
              ) : (
                <Link as={linkAs ?? "a"} href={item.href} tone="secondary" underline="hover">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
