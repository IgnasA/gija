import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../internal.ts";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "type" | "size"> {
  /** Visible label, clickable. */
  label: string;
  /** Extra explanation under the label. */
  hint?: string;
  /** Error message. Sets aria-invalid and replaces the hint. */
  error?: string;
}

export function Checkbox({ label, hint, error, id, className, ...rest }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const message = error ?? hint;
  return (
    <div className={cx("gija-choice", className)}>
      <input
        type="checkbox"
        id={inputId}
        className="gija-choice__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${inputId}-message` : undefined}
        {...rest}
      />
      <div className="gija-choice__text">
        <label className="gija-choice__label" htmlFor={inputId}>
          {label}
        </label>
        {message && (
          <span id={`${inputId}-message`} className={cx("gija-input__message", error && "gija-input__message--error")}>
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
