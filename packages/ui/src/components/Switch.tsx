import { useId, type InputHTMLAttributes } from "react";
import { cx } from "../internal.ts";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "type" | "size" | "role"> {
  /** What is on when the switch is on. Must not change with the state. */
  label: string;
  /** Extra explanation under the label. */
  hint?: string;
}

export function Switch({ label, hint, id, className, ...rest }: SwitchProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cx("gija-choice", "gija-choice--switch", className)}>
      <div className="gija-choice__text">
        <label className="gija-choice__label" htmlFor={inputId}>
          {label}
        </label>
        {hint && (
          <span id={`${inputId}-hint`} className="gija-input__message">
            {hint}
          </span>
        )}
      </div>
      <input type="checkbox" role="switch" id={inputId} className="gija-switch" aria-describedby={hint ? `${inputId}-hint` : undefined} {...rest} />
    </div>
  );
}
