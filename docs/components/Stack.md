# Stack

Flexbox layout primitive: arranges children in a row or column with token-based gap and padding.

```tsx
import { Stack } from "@gija/ui";
```

## When to use
- Any time you need spacing between elements — this is the only sanctioned way to add space in product code.
- Building rows of actions, lists of cards, or vertical form layouts.

## When not to use
- Do not add margins or padding with inline styles or custom CSS. **Instead:** Wrap elements in a Stack and use `gap` / `padding`.
- Do not use for a 2D grid of item cards. **Instead:** Use Grid.

## Composition
- Nest Stacks: a column Stack of sections, each a row Stack of controls.
- Typical gaps: 1–2 inside a component, 3–4 between related elements, 6–8 between sections.
- Use justify="between" for a title on the left and an action on the right.
- `divided` separates the entries of a list with lines; use it instead of a Card around each entry.
- `as` changes the element and its typed attributes: as="form" gives a typed onSubmit, as="section" takes aria-labelledby.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `direction` | `"row" \| "column"` | no | `"column"` | Layout axis. |
| `gap` | `Space` | no | `0` | Gap between children, as a space token step (4 = 16px). |
| `padding` | `Space` | no |  | Inner padding, as a space token step. |
| `align` | `"start" \| "center" \| "end" \| "stretch" \| "baseline"` | no | `"stretch"` | Cross-axis alignment. |
| `justify` | `"start" \| "center" \| "end" \| "between"` | no | `"start"` | Main-axis distribution. |
| `divided` | `boolean` | no | `false` | Draw a line between children (column only). `gap` becomes the space on each side of the line. |
| `wrap` | `boolean` | no | `false` | Allow children to wrap onto multiple lines. |
| `as` | `ElementType` | no |  | Render as a different element, e.g. "ul", "section", "form". Other props and event handlers are typed for that element. |
| `className` | `string` | no |  |  |
| `children` | `ReactNode` | no |  |  |

## Accessibility
- Use `as="ul"` (with children rendered as `li`) when the content is semantically a list.

## Examples
### Header row with an action
```tsx
<Stack direction="row" justify="between" align="center">
  <Text as="h2" variant="title">Your projects</Text>
  <Button variant="secondary" size="sm">Edit</Button>
</Stack>
```

Related: Card, Text
