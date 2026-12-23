import { useId, type TextareaHTMLAttributes } from "react";
import { cx } from "../internal.ts";

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "style" | "cols"> {
  /** Visible label. Required: placeholders are not labels. */
  label: string;
  /** Helper text shown under the field. */
  hint?: string;
  /** Error message. Sets aria-invalid and replaces the hint. */
  error?: string;
  /** Visible lines before the field scrolls. */
  rows?: number;
}

export function Textarea({ label, hint, error, rows = 4, id, className, ...rest }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const message = error ?? hint;
  return (
    <div className={cx("gija-input", error && "gija-input--invalid", className)}>
      <label className="gija-input__label" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        className="gija-input__field gija-textarea"
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${fieldId}-message` : undefined}
        {...rest}
      />
      {message && (
        <span id={`${fieldId}-message`} className={cx("gija-input__message", error && "gija-input__message--error")}>
          {message}
        </span>
      )}
    </div>
  );
}
