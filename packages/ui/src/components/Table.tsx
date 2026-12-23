import type { ReactNode } from "react";
import { cx } from "../internal.ts";

export interface TableProps {
  /** Describes the table. Always read by screen readers; shown above the table unless `hideCaption`. */
  caption: string;
  hideCaption?: boolean;
  /** Columns in display order. `align: "end"` is for numbers. The first column names the row. */
  columns: { key: string; header: string; align?: "start" | "end" }[];
  /** One object per row, keyed by column `key`. `id` identifies the row. */
  rows: ({ id: string } & Record<string, ReactNode>)[];
  /** Shown in place of rows when there are none. */
  empty?: ReactNode;
  className?: string;
}

export function Table({ caption, hideCaption = false, columns, rows, empty = "Nothing here yet", className }: TableProps) {
  const align = (c: TableProps["columns"][number]) => (c.align === "end" ? "gija-table__cell--end" : undefined);
  return (
    // Focusable, so keyboard users can scroll a table wider than its container.
    <div className={cx("gija-table", className)} role="region" aria-label={caption} tabIndex={0}>
      <table className="gija-table__table">
        <caption className={cx("gija-table__caption", hideCaption && "gija-visually-hidden")}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={align(c)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="gija-table__empty">
                {empty}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c, i) =>
                i === 0 ? (
                  <th key={c.key} scope="row" className={align(c)}>
                    {row[c.key]}
                  </th>
                ) : (
                  <td key={c.key} className={align(c)}>
                    {row[c.key]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
