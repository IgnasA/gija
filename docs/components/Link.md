# Link

Navigates to another page or site, inline in text or on its own.

```tsx
import { Link } from "@gija/ui";
```

## When to use
- Any navigation: another page, a section of this page, an external site, a mailto address.

## When not to use
- Do not use Link for actions that change something on the page. **Instead:** Use Button, with variant="inline" inside a sentence.
- Do not wrap an ItemCard in a Link. **Instead:** Use ItemCard `href`; the whole card becomes clickable.

## Composition
- Link inherits its font and size, so put it inside Text to set the type.
- With a client-side router pass the router's link as `as`, e.g. as={NextLink}.
- Use underline="hover" only where position already says it is a link (navigation, breadcrumbs).

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `"brand" \| "primary" \| "secondary" \| "inherit"` | no | `"brand"` | Colour role. `inherit` takes the colour of the surrounding text. |
| `underline` | `"always" \| "hover"` | no | `"always"` | When the underline shows. Keep `always` inside running text. |
| `external` | `boolean` | no | `false` | Adds a decorative ↗ for links that leave the site. |
| `as` | `ElementType` | no |  | Render as a router link, e.g. Next.js `Link`. Other props are typed for that element. |
| `className` | `string` | no |  |  |
| `children` | `ReactNode` | no |  |  |

## Accessibility
- The label must make sense out of context ("Shipping policy", not "Click here").
- Repeated labels (several "Source" links) need an aria-label that starts with the visible label.
- The ↗ from `external` is hidden from screen readers.

## Examples
### In running text
```tsx
<Text>Read the <Link href="/help/shipping">shipping policy</Link> before you send the parcel.</Text>
```

### Leaving the site
```tsx
<Text><Link href="https://example.com/tracking" external>Track the parcel</Link></Text>
```

Related: Button, Text
