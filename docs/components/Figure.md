# Figure

A framed, full-width image such as a screenshot or size chart, with an optional caption.

```tsx
import { Figure } from "@gija/ui";
```

## When to use
- Images that belong to the content: screenshots, size charts, measurement guides.

## When not to use
- Do not use Figure for product photos in a grid. **Instead:** Use ItemCard; it crops, labels and links the photo.

## Composition
- Place it in a column Stack with the text it illustrates; it fills the width it is given.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `src` | `string` | yes |  |  |
| `alt` | `string` | yes |  | Describe what the image shows. |
| `width` | `number` | yes |  | Intrinsic width in px. With `height`, reserves the space so the page does not jump. |
| `height` | `number` | yes |  | Intrinsic height in px. |
| `caption` | `ReactNode` | no |  | Visible caption under the image. |
| `eager` | `boolean` | no | `false` | Load straight away instead of when scrolled near. Only for images visible on arrival. |
| `className` | `string` | no |  |  |

## Accessibility
- `alt` describes the image; `caption` adds context and must not repeat it.

## Examples
### Size chart
```tsx
<Figure src="/size-chart.png" alt="Chest and length measurements for sizes S to XL" width={1200} height={600} caption="Measured flat, in centimetres." />
```

Related: ItemCard, Stack
