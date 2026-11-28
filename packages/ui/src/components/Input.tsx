import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../internal.ts";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "size"> {
  /** Visible label. Required — placeholders are not labels. */
  label: string;
  /** Helper text shown under the field. */
  hint?: string;
  /** Error message. Sets aria-invalid and replaces the hint. */
  error?: string;
  /** Text shown inside the field before the value, e.g. "€". */
  prefix?: string;
}

export function Input({ label, hint, error, prefix, id, className, ...rest }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;
  return (
    <div className={cx("gija-input", error && "gija-input--invalid", className)}>
      <label className="gija-input__label" htmlFor={inputId}>
        {label}
      </label>
      <div className="gija-input__field">
        {prefix && (
          <span className="gija-input__prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          className="gija-input__control"
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        />
      </div>
      {message && (
        <span id={messageId} className={cx("gija-input__message", error && "gija-input__message--error")}>
          {message}
        </span>
      )}
    </div>
  );
}
