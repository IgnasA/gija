# Button

Triggers an action. Variants express emphasis: primary, secondary, ghost, critical, inline.

```tsx
import { Button } from "@gija/ui";
```

## When to use
- Submitting forms, confirming dialogs, starting a flow (Buy now, Make an offer, Upload).

## When not to use
- Do not use raw <button> elements. **Instead:** Use Button; it handles focus rings, loading and disabled states.
- Do not use Button for navigation to another page. **Instead:** Use Link.
- Do not place two primary buttons side by side. **Instead:** Pair one primary with one secondary or ghost.

## Composition
- Group buttons in a Stack direction="row" gap={2}; the primary action goes last (rightmost).
- variant="inline" is for a small action inside running text; put it inside Text.
- In modal footers and mobile CTAs use fullWidth.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "critical" \| "inline"` | no | `"primary"` | Visual emphasis. Use one `primary` per view. `inline` sits inside a sentence, takes its font from it and ignores `size`. |
| `size` | `"sm" \| "md" \| "lg"` | no | `"md"` |  |
| `fullWidth` | `boolean` | no | `false` | Stretch to the container width (mobile CTAs, modal footers). |
| `loading` | `boolean` | no | `false` | Shows a spinner, sets aria-busy and blocks clicks. Keeps the variant colours; pair with `loadingLabel`. |
| `loadingLabel` | `string` | no |  | Label while loading, describing the action in progress (e.g. "Uploading…"). Defaults to the normal label. |
| `iconStart` | `ReactNode` | no |  | Decorative icon before the label. |
| `children` | `ReactNode` | yes |  |  |

Also accepts: `Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style">`.

## Accessibility
- Label must describe the action ("Buy now", not "Click here").
- Icon-only buttons are not supported yet; always include a text label.
- Use `loading` instead of disabling during async work so screen readers announce busy state.
- Pair `loading` with `loadingLabel` naming the action in progress ("Uploading…", "Sending offer…").

## Examples
### Primary + secondary pair
```tsx
<Stack direction="row" gap={2} justify="end">
  <Button variant="secondary">Make an offer</Button>
  <Button>Buy now</Button>
</Stack>
```

### Async submit
```tsx
<Button type="submit" loading={isSaving} loadingLabel="Uploading…" fullWidth>Upload item</Button>
```

Related: Link, Modal, Stack
