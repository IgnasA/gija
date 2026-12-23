import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../internal.ts";

export interface TextProps extends Omit<HTMLAttributes<HTMLElement>, "style"> {
  /** Typographic scale step. `display` is for a landing page's single largest line; `code` is small monospace. */
  variant?: "display" | "heading" | "title" | "body-lg" | "body" | "caption" | "code";
  /** Colour role. */
  tone?: "primary" | "secondary" | "brand" | "critical" | "inverse";
  weight?: "regular" | "medium" | "bold";
  /** Semantic element. Headings must use h1–h6 so the page outline is correct. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "label" | "strong";
  /** Clamp to N lines with an ellipsis. */
  maxLines?: 1 | 2 | 3;
  /** For `as="label"`: the id of the associated control. */
  htmlFor?: string;
  children?: ReactNode;
}

const defaultWeight = { display: "bold", heading: "bold", title: "bold", "body-lg": "regular", body: "regular", caption: "regular", code: "regular" } as const;

export function Text({ variant = "body", tone = "primary", weight, as: Tag = "p", maxLines, className, children, ...rest }: TextProps) {
  return (
    <Tag
      className={cx(
        "gija-text",
        `gija-text--${variant}`,
        `gija-text--tone-${tone}`,
        `gija-text--weight-${weight ?? defaultWeight[variant]}`,
        maxLines && `gija-text--clamp-${maxLines}`,
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
