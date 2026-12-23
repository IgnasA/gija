# Disclosure

One line that expands to show more.

```tsx
import { Disclosure } from "@gija/ui";
```

## When to use
- Secondary detail most people skip: FAQs, advanced options.

## When not to use
- Do not hide anything needed to finish the task. **Instead:** Show it.
- Do not use to switch between equal views. **Instead:** Use Tabs.

## Composition
- Stack several for an FAQ; give them the same `name` to keep only one open.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `summary` | `string` | yes |  | Always-visible line that opens and closes the content. |
| `defaultOpen` | `boolean` | no | `false` | Start open. |
| `name` | `string` | no |  | Give several the same name to allow only one open at a time. |
| `children` | `ReactNode` | yes |  |  |
| `className` | `string` | no |  |  |

## Accessibility
- Built on details/summary, so keyboard use and find-in-page work.

## Examples
### FAQ entry
```tsx
<Disclosure summary="Can I change plans later?"><Text>Yes, at any time.</Text></Disclosure>
```

Related: Tabs
