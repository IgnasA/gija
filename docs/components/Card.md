# Card

Bordered surface that groups related content (order summary, seller info, settings section).

```tsx
import { Card } from "@gija/ui";
```

## When to use
- Grouping a block of related content that should read as one unit.

## When not to use
- Do not build item/listing tiles from Card. **Instead:** Use ItemCard, which encodes the listing layout.
- Do not nest Cards inside Cards. **Instead:** Use a Stack with gap inside a single Card, or Card surface="subtle" for an inset.

## Composition
- Put a Stack inside the Card to space its contents; Card only provides the surface and padding.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `padding` | `Space` | no | `4` | Inner padding as a space token step. |
| `interactive` | `boolean` | no | `false` | Adds hover elevation. Use when the whole card is clickable. |
| `surface` | `"canvas" \| "subtle"` | no | `"canvas"` | Surface fill. |
| `as` | `ElementType` | no | `"div"` |  |
| `children` | `ReactNode` | no |  |  |

Also accepts: `Omit<HTMLAttributes<HTMLElement>, "style">`.

## Accessibility
- If interactive, render as="a" or put a single link inside; don't attach onClick to a div.

## Examples
### Order summary
```tsx
<Card>
  <Stack gap={3}>
    <Text as="h2" variant="title">Order summary</Text>
    <Stack direction="row" justify="between">
      <Text>Item</Text>
      <Text weight="medium">€24.00</Text>
    </Stack>
  </Stack>
</Card>
```

Related: Stack, ItemCard
