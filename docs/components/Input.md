# Input

Labelled single-line text field with hint, error and prefix support.

```tsx
import { Input } from "@gija/ui";
```

## When to use
- Collecting short text, numbers, emails or prices from a member.

## When not to use
- Do not use raw <input> or <label> elements. **Instead:** Use Input; it wires label, hint and error to the control for screen readers.
- Do not use the placeholder as the label. **Instead:** Always pass `label`; use `hint` for guidance.

## Composition
- Stack form fields vertically with gap={4}; put the submit Button last with fullWidth on mobile.
- For prices, use type="number" inputMode="decimal" prefix="€".

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | Visible label. Required — placeholders are not labels. |
| `hint` | `string` | no |  | Helper text shown under the field. |
| `error` | `string` | no |  | Error message. Sets aria-invalid and replaces the hint. |
| `prefix` | `string` | no |  | Text shown inside the field before the value, e.g. "€". |

Also accepts: `Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "size">`.

## Accessibility
- `label` is required by the type system.
- Pass `error` rather than colouring the border yourself; it sets aria-invalid and aria-describedby.

## Examples
### Price field
```tsx
<Input label="Price" type="number" inputMode="decimal" prefix="€" hint="Buyers see this price plus fees." />
```

### With error
```tsx
<Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error="Add a title of at least 5 characters" />
```

Related: Button, Stack
