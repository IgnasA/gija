import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "Table",
  summary: "Rows and columns of data that people compare or look up.",
  category: "display",
  whenToUse: ["Data with the same fields in every row: invoices, members, results."],
  whenNotToUse: [
    { rule: "Do not use for page layout.", instead: "Use Grid or Stack." },
    { rule: "Do not use for a single column.", instead: "Use a divided Stack." },
  ],
  composition: [
    "Put the identifying column first; it becomes the row header.",
    "Use align: \"end\" for numbers. Cells take any content, such as a Badge or Link.",
  ],
  a11y: [
    "`caption` is required and names the table.",
    "Wide tables scroll inside their own focusable region.",
  ],
  examples: [
    { title: "Invoices", code: `<Table caption="Invoices" columns={[{ key: "no", header: "Number" }, { key: "total", header: "Total", align: "end" }]} rows={[{ id: "1", no: "2026-014", total: "€120.00" }]} />` },
  ],
  replacesElements: ["table"],
  related: ["Grid", "Stack"],
};
