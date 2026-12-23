import { useId, type SelectHTMLAttributes } from "react";
import { cx } from "../internal.ts";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "style" | "size" | "multiple" | "children"> {
  /** Visible label. */
  label: string;
  /** Choices, in display order. */
  options: { value: string; label: string; disabled?: boolean }[];
  /** Unselectable first entry shown until a choice is made, e.g. "Choose a country". */
  placeholder?: string;
  /** Helper text shown under the field. */
  hint?: string;
  /** Error message. Sets aria-invalid and replaces the hint. */
  error?: string;
}

export function Select({ label, options, placeholder, hint, error, id, className, value, defaultValue, ...rest }: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const message = error ?? hint;
  return (
    <div className={cx("gija-input", error && "gija-input--invalid", className)}>
      <label className="gija-input__label" htmlFor={fieldId}>
        {label}
      </label>
      <div className="gija-input__field gija-select">
        <select
          id={fieldId}
          className="gija-input__control gija-select__control"
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? `${fieldId}-message` : undefined}
          value={value}
          defaultValue={value === undefined ? (defaultValue ?? (placeholder ? "" : undefined)) : undefined}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      {message && (
        <span id={`${fieldId}-message`} className={cx("gija-input__message", error && "gija-input__message--error")}>
          {message}
        </span>
      )}
    </div>
  );
}
