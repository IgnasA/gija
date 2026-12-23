import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../internal.ts";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style"> {
  /** Visual emphasis. Use one `primary` per view. `inline` sits inside a sentence, takes its font from it and ignores `size`. */
  variant?: "primary" | "secondary" | "ghost" | "critical" | "inline";
  size?: "sm" | "md" | "lg";
  /** Stretch to the container width (mobile CTAs, modal footers). */
  fullWidth?: boolean;
  /** Shows a spinner, sets aria-busy and blocks clicks. Keeps the variant colours; pair with `loadingLabel`. */
  loading?: boolean;
  /** Label while loading, describing the action in progress (e.g. "Uploading…"). Defaults to the normal label. */
  loadingLabel?: string;
  /** Decorative icon before the label. */
  iconStart?: ReactNode;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  loadingLabel,
  iconStart,
  type = "button",
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx("gija-button", `gija-button--${variant}`, `gija-button--${size}`, fullWidth && "gija-button--full", className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="gija-button__spinner" aria-hidden="true" /> : iconStart && <span aria-hidden="true">{iconStart}</span>}
      <span>{loading && loadingLabel ? loadingLabel : children}</span>
    </button>
  );
}
