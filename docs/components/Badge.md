# Badge

Small non-interactive status label (Sold, Reserved, New with tags, Verified).

```tsx
import { Badge } from "@gija/ui";
```

## When to use
- Showing a status or attribute that should stand out from metadata text.

## When not to use
- Do not make badges clickable. **Instead:** Use Button variant="ghost" size="sm" for filter chips until a Chip component exists.
- Do not use a badge for long text. **Instead:** Use Text variant="caption".

## Composition
- Sold/Reserved on listings: use ItemCard `status`, not a Badge.
- Use emphasis="strong" only for states that must be seen at a glance; one strong badge per item at most.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `"neutral" \| "success" \| "warning" \| "critical" \| "brand"` | no | `"neutral"` | Semantic meaning, which drives colour. |
| `emphasis` | `"subtle" \| "strong"` | no | `"subtle"` | `strong` is a solid fill for statuses that must be noticed at a glance (e.g. over photos). |
| `children` | `ReactNode` | yes |  | Short label, 1–3 words. |
| `className` | `string` | no |  |  |

## Accessibility
- Colour is never the only signal; the label text must carry the meaning.

## Examples
### Sold
```tsx
<Badge tone="critical">Sold</Badge>
```

### Condition
```tsx
<Badge tone="success">New with tags</Badge>
```

Related: ItemCard
