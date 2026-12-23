# Switch

Turns one setting on or off, effective immediately.

```tsx
import { Switch } from "@gija/ui";
```

## When to use
- Settings that apply as soon as they are flipped: notifications, dark mode.

## When not to use
- Do not use inside a form that needs a Save button. **Instead:** Use Checkbox.

## Composition
- The label sits left and the switch right; stack several with a divided Stack.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | What is on when the switch is on. Must not change with the state. |
| `hint` | `string` | no |  | Extra explanation under the label. |

Also accepts: `Omit<InputHTMLAttributes<HTMLInputElement>, "style" | "type" | "size" | "role">`.

## Accessibility
- Exposed as role="switch". Keep the label the same in both states.

## Examples
### Setting
```tsx
<Switch label="Email notifications" hint="Mentions and replies" defaultChecked />
```

Related: Checkbox
