# ItemCard

Marketplace listing tile: photo, price, title, brand/size/condition, sold/reserved status and favourite toggle.

```tsx
import { ItemCard } from "@gija/ui";
```

## When to use
- Anywhere a listing is shown in a feed, search results, a seller's wardrobe or 'similar items'.

## When not to use
- Do not rebuild a listing tile from Card, img and Text. **Instead:** Use ItemCard; price formatting, clamping and the favourite button's a11y are built in.
- Do not format prices yourself. **Instead:** Pass `price` as a number and `currency`; ItemCard formats it.
- Do not pass Sold or Reserved through `badge`. **Instead:** Use `status="sold"` or `status="reserved"`; it adds a strong label, dims sold items and removes their favourite button.
- Do not use for an order line in checkout. **Instead:** Use Card + Stack + Text.

## Composition
- Lay ItemCards out in a Grid. Don't wrap them in fixed-width divs.
- Set `headingLevel` one below the heading above the grid: under an h1 page title use headingLevel={2}; under an h2 section use 3 (the default).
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
| `status` | `"available" \| "reserved" \| "sold"` | no | `"available"` | Listing status. Shows a strong label; sold items are dimmed and can't be favourited. |
| `badge` | `ReactNode` | no |  | Extra label over the image (e.g. "New"). Not for Sold/Reserved: use `status`. Hidden when a status label is shown. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | no | `3` | Heading level of the title: one below the section heading the card sits under. |
| `href` | `string` | no |  | Link to the item page. The whole card becomes clickable. |
| `favourited` | `boolean` | no |  | Controlled favourite state. Omit both favourite props to hide the heart. |
| `onFavouriteToggle` | `(next: boolean) => void` | no |  |  |
| `className` | `string` | no |  |  |

## Accessibility
- imageAlt is required; describe the garment.
- Heading levels must not skip: match `headingLevel` to the page outline.
- The favourite button gets an aria-label and aria-pressed automatically.

## Examples
### Wardrobe grid under a page heading
```tsx
<Stack gap={6}>
  <Text as="h1" variant="heading">Anna's wardrobe</Text>
  <Grid columns={3}>
    <ItemCard
      title="Wool overshirt"
      price={24.5}
      imageSrc="/items/123.jpg"
      imageAlt="Green wool overshirt, front view"
      brand="COS"
      size="M"
      condition="Very good"
      href="/items/123"
      status="reserved"
      headingLevel={2}
      favourited={isFav}
      onFavouriteToggle={setFav}
    />
  </Grid>
</Stack>
```

Related: Grid, Badge
