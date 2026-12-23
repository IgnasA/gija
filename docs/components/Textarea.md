# Textarea

Labelled multi-line text field with hint and error support.

```tsx
import { Textarea } from "@gija/ui";
```

## When to use
- Free text longer than a line: descriptions, comments, messages.

## When not to use
- Do not use for a single line of text. **Instead:** Use Input.

## Composition
- Stack with other fields at gap={4}. Set `rows` to the length you expect.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | Visible label. Required: placeholders are not labels. |
| `hint` | `string` | no |  | Helper text shown under the field. |
| `error` | `string` | no |  | Error message. Sets aria-invalid and replaces the hint. |
| `rows` | `number` | no | `4` | Visible lines before the field scrolls. |

Also accepts: `Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "style" | "cols">`.

## Accessibility
- `label` is required.
- Pass `error` for problems; it sets aria-invalid and aria-describedby.

## Examples
### Message
```tsx
<Textarea label="Message" rows={5} hint="We reply within one working day." />
```

Related: Input
