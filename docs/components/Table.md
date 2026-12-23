# Table

Rows and columns of data that people compare or look up.

```tsx
import { Table } from "@gija/ui";
```

## When to use
- Data with the same fields in every row: invoices, members, results.

## When not to use
- Do not use for page layout. **Instead:** Use Grid or Stack.
- Do not use for a single column. **Instead:** Use a divided Stack.

## Composition
- Put the identifying column first; it becomes the row header.
- Use align: "end" for numbers. Cells take any content, such as a Badge or Link.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `caption` | `string` | yes |  | Describes the table. Always read by screen readers; shown above the table unless `hideCaption`. |
| `hideCaption` | `boolean` | no | `false` |  |
| `columns` | `{ key: string; header: string; align?: "start" \| "end" }[]` | yes |  | Columns in display order. `align: "end"` is for numbers. The first column names the row. |
| `rows` | `({ id: string } & Record<string, ReactNode>)[]` | yes |  | One object per row, keyed by column `key`. `id` identifies the row. |
| `empty` | `ReactNode` | no | `"Nothing here yet"` | Shown in place of rows when there are none. |
| `className` | `string` | no |  |  |

## Accessibility
- `caption` is required and names the table.
- Wide tables scroll inside their own focusable region.

## Examples
### Invoices
```tsx
<Table caption="Invoices" columns={[{ key: "no", header: "Number" }, { key: "total", header: "Total", align: "end" }]} rows={[{ id: "1", no: "2026-014", total: "€120.00" }]} />
```

Related: Grid, Stack
