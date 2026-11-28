# Modal

Blocking dialog for a short, focused task or confirmation (make an offer, confirm delete).

```tsx
import { Modal } from "@gija/ui";
```

## When to use
- A decision the member must make before continuing, or a small form that shouldn't leave the page.

## When not to use
- Do not use raw <dialog> or a hand-built overlay. **Instead:** Use Modal; it handles Escape, scrim click and labelling.
- Do not put long flows (multi-step checkout) in a modal. **Instead:** Use a full page.

## Composition
- Footer holds at most two Buttons in a Stack direction="row" gap={2} justify="end", primary last.
- Body content goes in a Stack gap={4}.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | yes |  |  |
| `onClose` | `() => void` | yes |  | Called on Escape, scrim click and the close button. |
| `title` | `string` | yes |  | Required. Rendered as the dialog's accessible name. |
| `children` | `ReactNode` | no |  |  |
| `footer` | `ReactNode` | no |  | Actions, usually one or two Buttons. |

## Accessibility
- `title` is required and becomes the accessible name.
- Return focus to the trigger after closing.

## Examples
### Make an offer
```tsx
<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Make an offer"
  footer={
    <Stack direction="row" gap={2} justify="end">
      <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={submit}>Send offer</Button>
    </Stack>
  }
>
  <Input label="Your offer" type="number" inputMode="decimal" prefix="€" />
</Modal>
```

Related: Button, Input
