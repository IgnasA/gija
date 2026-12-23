# Tabs

Switches between views of the same subject without leaving the page.

```tsx
import { Tabs } from "@gija/ui";
```

## When to use
- 2 to 6 parallel views that are not needed at the same time.

## When not to use
- Do not use to move between pages. **Instead:** Use Link.
- Do not use for steps that must be done in order. **Instead:** Show one step at a time with Progress.

## Composition
- Labels are one or two words. Put the content in `items[].content`.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | Accessible name of the tab list. |
| `items` | `{ id: string; label: string; content: ReactNode }[]` | yes |  | Tabs in display order. `id` must be unique within the set. |
| `defaultTab` | `string` | no |  | `id` of the tab open at first. Defaults to the first one. |
| `onTabChange` | `(id: string) => void` | no |  |  |
| `className` | `string` | no |  |  |

## Accessibility
- Arrow keys, Home and End move between tabs; Tab moves into the panel.
- `label` names the set for screen readers.

## Examples
### Project views
```tsx
<Tabs label="Project" items={[{ id: "overview", label: "Overview", content: <Text>Summary</Text> }, { id: "activity", label: "Activity", content: <Text>History</Text> }]} />
```

Related: Disclosure, Link
