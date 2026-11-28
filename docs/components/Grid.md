# Grid

Two-dimensional grid of equal-width cells: listing feeds, wardrobes, search results.

```tsx
import { Grid } from "@gija/ui";
```

## When to use
- Laying out repeated items (ItemCards, Cards) in rows and columns.

## When not to use
- Do not build grids from Stack wrap with fixed-width wrapper divs. **Instead:** Use Grid; cells stay equal width without inline styles.
- Do not use Grid for a single row of actions or a form. **Instead:** Use Stack direction="row".

## Composition
- Put ItemCards directly inside Grid; no wrapper divs.
- For a small known set, pick `columns` that divides the item count evenly (6 items → columns={3}) so the last row isn't left with orphans.
- For feeds of unknown length, omit `columns` and let `minColumnWidth` decide.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `columns` | `2 \| 3 \| 4 \| 5 \| 6` | no |  | Fixed number of columns. Omit to fit as many columns as `minColumnWidth` allows. |
| `minColumnWidth` | `number` | no | `160` | Minimum column width in px, used when `columns` is omitted. |
| `gap` | `Space` | no | `4` | Gap between cells, as a space token step. |
| `as` | `"div" \| "ul" \| "section"` | no | `"div"` | Use "ul" when the items are a list (wrap each child in <li>). |
| `className` | `string` | no |  |  |
| `children` | `ReactNode` | no |  |  |

## Accessibility
- When the items are semantically a list, use as="ul" and wrap each child in <li>.

## Examples
### Wardrobe of six listings
```tsx
<Grid columns={3} gap={4}>
  {items.map((item) => (
    <ItemCard key={item.id} {...item} />
  ))}
</Grid>
```

Related: ItemCard, Stack
