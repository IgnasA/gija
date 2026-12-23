# Checkbox

A single yes/no choice, or one of several independent choices, in a form.

```tsx
import { Checkbox } from "@gija/ui";
```

## When to use
- Agreeing to something, or picking any number of options, saved when the form is submitted.

## When not to use
- Do not use for a setting that applies at once. **Instead:** Use Switch.
- Do not use when only one of several can be chosen. **Instead:** Use RadioGroup.

## Composition
- Stack related checkboxes at gap={2} under a Text heading.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | Visible label, clickable. |
| `hint` | `string` | no |  | Extra explanation under the label. |
| `error` | `string` | no |  | Error message. Sets aria-invalid and replaces the hint. |

Also accepts: `Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "type" | "size">`.

## Accessibility
- The label states what is true when ticked.

## Examples
### Consent
```tsx
<Checkbox label="Email me product updates" hint="At most once a month." />
```

Related: Switch, RadioGroup
