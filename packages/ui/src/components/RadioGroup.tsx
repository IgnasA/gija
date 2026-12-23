import { useId } from "react";
import { cx } from "../internal.ts";

export interface RadioGroupProps {
  /** Question or name of the group, shown above the choices. */
  label: string;
  /** Choices, in display order. */
  options: { value: string; label: string; hint?: string; disabled?: boolean }[];
  /** Form field name. Generated when omitted. */
  name?: string;
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Error message for the whole group. */
  error?: string;
  required?: boolean;
  className?: string;
}

export function RadioGroup({ label, options, name, value, defaultValue, onValueChange, error, required, className }: RadioGroupProps) {
  const id = useId();
  const controlled = value !== undefined;
  return (
    <fieldset className={cx("gija-radio-group", className)} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="gija-input__label gija-radio-group__label">{label}</legend>
      {options.map((o, i) => (
        <div key={o.value} className="gija-choice">
          <input
            type="radio"
            id={`${id}-${i}`}
            className="gija-choice__control"
            name={name ?? id}
            value={o.value}
            disabled={o.disabled}
            required={required}
            checked={controlled ? value === o.value : undefined}
            defaultChecked={controlled ? undefined : defaultValue === o.value}
            readOnly={controlled && !onValueChange ? true : undefined}
            onChange={onValueChange ? () => onValueChange(o.value) : undefined}
            aria-describedby={o.hint ? `${id}-${i}-hint` : undefined}
          />
          <div className="gija-choice__text">
            <label className="gija-choice__label" htmlFor={`${id}-${i}`}>
              {o.label}
            </label>
            {o.hint && (
              <span id={`${id}-${i}-hint`} className="gija-input__message">
                {o.hint}
              </span>
            )}
          </div>
        </div>
      ))}
      {error && (
        <span id={`${id}-error`} className="gija-input__message gija-input__message--error">
          {error}
        </span>
      )}
    </fieldset>
  );
}
