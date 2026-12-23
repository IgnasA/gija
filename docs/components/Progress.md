# Progress

Bar showing how far a task has got.

```tsx
import { Progress } from "@gija/ui";
```

## When to use
- Uploads, imports and multi-step setup.

## When not to use
- Do not use for a button that is waiting. **Instead:** Use Button `loading`.

## Composition
- Leave out `value` only when the amount cannot be known.
- Use `valueLabel` for countable things: "3 of 8 files".

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | yes |  | What is progressing. |
| `value` | `number` | no |  | Amount done, from 0 to `max`. Omit when the amount is unknown. |
| `max` | `number` | no | `100` |  |
| `valueLabel` | `string` | no |  | Text for the current amount, e.g. "3 of 8 files". Defaults to a percentage. |
| `className` | `string` | no |  |  |

## Accessibility
- Exposed as role="progressbar" named by `label`.

## Examples
### Upload
```tsx
<Progress label="Uploading photos" value={3} max={8} valueLabel="3 of 8 files" />
```

Related: Button
