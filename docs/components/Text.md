# Text

All typography: headings, body copy, captions and metadata, with semantic tone colours.

```tsx
import { Text } from "@gija/ui";
```

## When to use
- Every piece of visible text that is not inside another component's own props (e.g. Button label, Badge).

## When not to use
- Do not use raw h1–h6, p or span with custom font sizes or colours. **Instead:** Use Text with `variant`, `tone` and `as`.
- Do not pick a variant for its size alone when the element is a heading. **Instead:** Set `as="h2"` (etc.) for headings and choose variant for size.

## Composition
- One `heading` per page. Section titles use `title` as h2/h3.
- Metadata under a title (brand, size, timestamps) uses variant="caption" tone="secondary".

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `"heading" \| "title" \| "body-lg" \| "body" \| "caption"` | no | `"body"` | Typographic scale step. |
| `tone` | `"primary" \| "secondary" \| "brand" \| "critical" \| "inverse"` | no | `"primary"` | Colour role. |
| `weight` | `"regular" \| "medium" \| "bold"` | no |  |  |
| `as` | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" \| "p" \| "span" \| "label" \| "strong"` | no | `"p"` | Semantic element. Headings must use h1–h6 so the page outline is correct. |
| `maxLines` | `1 \| 2 \| 3` | no |  | Clamp to N lines with an ellipsis. |
| `htmlFor` | `string` | no |  | For `as="label"`: the id of the associated control. |
| `children` | `ReactNode` | no |  |  |

Also accepts: `Omit<HTMLAttributes<HTMLElement>, "style">`.

## Accessibility
- Heading levels must not skip (h1 → h3).
- tone="secondary" meets 4.5:1 on canvas and subtle backgrounds; do not put it on brand colours.

## Examples
### Page heading
```tsx
<Text as="h1" variant="heading">Sell an item</Text>
```

### Metadata line
```tsx
<Text variant="caption" tone="secondary">Levi's · M · Very good</Text>
```

Related: Stack
