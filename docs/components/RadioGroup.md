# RadioGroup

Pick exactly one of a few visible options.

```tsx
import { RadioGroup } from "@gija/ui";
```

## When to use
- 2 to 5 options worth comparing side by side: plan, delivery method, visibility.

## When not to use
- Do not use for long lists. **Instead:** Use Select.
- Do not use for a yes/no answer. **Instead:** Use Checkbox.

## Composition
- Give a sensible `defaultValue` when there is one.
- `onValueChange` receives the value, not the event.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | Question or name of the group, shown above the choices. |
| `options` | `{ value: string; label: string; hint?: string; disabled?: boolean }[]` | yes |  | Choices, in display order. |
| `name` | `string` | no |  | Form field name. Generated when omitted. |
| `value` | `string` | no |  | Selected value (controlled). |
| `defaultValue` | `string` | no |  | Initially selected value (uncontrolled). |
| `onValueChange` | `(value: string) => void` | no |  |  |
| `error` | `string` | no |  | Error message for the whole group. |
| `required` | `boolean` | no |  |  |
| `className` | `string` | no |  |  |

## Accessibility
- Rendered as a fieldset with the label as its legend; arrow keys move between options.

## Examples
### Visibility
```tsx
<RadioGroup label="Who can see this?" defaultValue="team" options={[{ value: "team", label: "My team" }, { value: "all", label: "Everyone", hint: "Including guests" }]} />
```

Related: Select, Checkbox
