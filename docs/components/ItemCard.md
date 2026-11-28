# ItemCard

Marketplace listing tile: photo, price, title, brand/size/condition, status badge and favourite toggle.

```tsx
import { ItemCard } from "@gija/ui";
```

## When to use
- Anywhere a listing is shown in a feed, search results, a seller's wardrobe or 'similar items'.

## When not to use
- Do not rebuild a listing tile from Card, img and Text. **Instead:** Use ItemCard; price formatting, clamping and the favourite button's a11y are built in.
- Do not format prices yourself. **Instead:** Pass `price` as a number and `currency`; ItemCard formats it.
- Do not use for an order line in checkout. **Instead:** Use Card + Stack + Text.

## Composition
- Grids: Stack direction="row" wrap gap={4}, each ItemCard inside a fixed-width wrapper (e.g. 180px).
- Pass status through `badge={<Badge tone="critical">Sold</Badge>}`.
- Provide `href` so the title becomes the link; don't wrap the card in another <a>.

## Props
| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | yes |  | Listing title, e.g. "Wool overshirt". Clamped to one line. |
| `price` | `number` | yes |  | Price in major units (24.5 = €24.50). |
| `currency` | `string` | no | `"EUR"` | ISO 4217 currency code. |
| `imageSrc` | `string` | yes |  |  |
| `imageAlt` | `string` | yes |  | Describe the item, not the photo ("Green wool overshirt, front view"). |
| `brand` | `string` | no |  |  |
| `size` | `string` | no |  |  |
| `condition` | `string` | no |  |  |
| `badge` | `ReactNode` | no |  | Status shown over the image. Pass a <Badge>. |
| `href` | `string` | no |  | Link to the item page. The whole card becomes clickable. |
| `favourited` | `boolean` | no |  | Controlled favourite state. Omit both favourite props to hide the heart. |
| `onFavouriteToggle` | `(next: boolean) => void` | no |  |  |
| `className` | `string` | no |  |  |

## Accessibility
- imageAlt is required; describe the garment.
- The favourite button gets an aria-label and aria-pressed automatically.

## Examples
### Listing with badge and favourite
```tsx
<ItemCard
  title="Wool overshirt"
  price={24.5}
  imageSrc="/items/123.jpg"
  imageAlt="Green wool overshirt, front view"
  brand="COS"
  size="M"
  condition="Very good"
  href="/items/123"
  badge={<Badge tone="brand">Reserved</Badge>}
  favourited={isFav}
  onFavouriteToggle={setFav}
/>
```

Related: Badge, Stack
