# Alert

Inline message about the state of the page or the result of an action.

```tsx
import { Alert } from "@gija/ui";
```

## When to use
- Confirming a result, warning about a consequence, or explaining a failure next to where it matters.

## When not to use
- Do not use for one invalid field. **Instead:** Use the field's `error`.
- Do not use to ask for a decision. **Instead:** Use Modal.
- Do not use for a one-word status. **Instead:** Use Badge.

## Composition
- Put it above the content it is about. At most one `action`.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `tone` | `"neutral" \| "success" \| "warning" \| "critical"` | no | `"neutral"` | Meaning, which drives colour. |
| `title` | `string` | yes |  | Short statement of what happened. |
| `children` | `ReactNode` | no |  | What it means or what to do next. |
| `action` | `ReactNode` | no |  | One action, usually a small Button or a Link. |
| `live` | `boolean` | no | `false` | Announce to screen readers. Set it when the alert appears after an action, not when it is there on load. |
| `className` | `string` | no |  |  |

## Accessibility
- Set `live` when it appears after a user action so it is announced; critical alerts interrupt, others wait.
- The title carries the meaning; colour only supports it.

## Examples
### Payment failed
```tsx
<Alert tone="critical" title="Payment failed" live action={<Button size="sm" variant="secondary">Try again</Button>}>Your card was declined.</Alert>
```

Related: Badge, Modal
