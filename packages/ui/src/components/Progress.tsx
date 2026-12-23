import { useId } from "react";
import { cx } from "../internal.ts";

export interface ProgressProps {
  /** What is progressing. */
  label: string;
  /** Amount done, from 0 to `max`. Omit when the amount is unknown. */
  value?: number;
  max?: number;
  /** Text for the current amount, e.g. "3 of 8 files". Defaults to a percentage. */
  valueLabel?: string;
  className?: string;
}

export function Progress({ label, value, max = 100, valueLabel, className }: ProgressProps) {
  const id = useId();
  const known = value !== undefined;
  const percent = known && max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const text = valueLabel ?? (known ? `${Math.round(percent)}%` : undefined);
  return (
    <div className={cx("gija-progress", className)}>
      <div className="gija-progress__header">
        <span id={id} className="gija-input__label">
          {label}
        </span>
        {text && <span className="gija-input__message">{text}</span>}
      </div>
      <div
        className="gija-progress__track"
        role="progressbar"
        aria-labelledby={id}
        aria-valuemin={known ? 0 : undefined}
        aria-valuemax={known ? 100 : undefined}
        aria-valuenow={known ? Math.round(percent) : undefined}
        aria-valuetext={text}
      >
        <div className={cx("gija-progress__bar", !known && "gija-progress__bar--unknown")} style={known ? { width: `${percent}%` } : undefined} />
      </div>
    </div>
  );
}
