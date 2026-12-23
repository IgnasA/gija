# Select

Labelled native dropdown for choosing one option from a list.

```tsx
import { Select } from "@gija/ui";
```

## When to use
- Choosing one of about 6 or more known options: country, category, time zone.

## When not to use
- Do not use for 5 options or fewer when there is room. **Instead:** Use RadioGroup, which shows every choice.
- Do not use for on/off settings. **Instead:** Use Switch or Checkbox.

## Composition
- Pass choices through `options`; it takes no children.
- Use `placeholder` instead of a fake first option.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | Visible label. |
| `options` | `{ value: string; label: string; disabled?: boolean }[]` | yes |  | Choices, in display order. |
| `placeholder` | `string` | no |  | Unselectable first entry shown until a choice is made, e.g. "Choose a country". |
| `hint` | `string` | no |  | Helper text shown under the field. |
| `error` | `string` | no |  | Error message. Sets aria-invalid and replaces the hint. |

Also accepts: `Omit<SelectHTMLAttributes<HTMLSelectElement>, "style" | "size" | "multiple" | "children">`.

## Accessibility
- Uses the native control, so keyboard and mobile pickers work.
- `label` is required.

## Examples
### With a placeholder
```tsx
<Select label="Country" placeholder="Choose a country" options={[{ value: "lt", label: "Lithuania" }, { value: "lv", label: "Latvia" }]} />
```

Related: RadioGroup, Input
