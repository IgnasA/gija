# Breadcrumbs

Shows where the page sits in the hierarchy, with links back up.

```tsx
import { Breadcrumbs } from "@gija/ui";
```

## When to use
- Pages two or more levels deep.

## When not to use
- Do not use on top-level pages or for step-by-step flows. **Instead:** Leave it out; use Progress for flows.

## Composition
- Place above the page heading. With a router pass `linkAs`.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | `{ label: string; href?: string }[]` | yes |  | Path from the top level to the current page. The last entry is the current page and is not a link. |
| `linkAs` | `ElementType` | no |  | Router link component, e.g. Next.js `Link`. |
| `label` | `string` | no | `"Breadcrumb"` | Accessible name of the navigation. |
| `className` | `string` | no |  |  |

## Accessibility
- A labelled nav; the last item is marked as the current page.

## Examples
### Settings page
```tsx
<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Settings", href: "/settings" }, { label: "Billing" }]} />
```

Related: Link
