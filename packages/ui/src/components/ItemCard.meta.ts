import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "ItemCard",
  summary: "Marketplace listing tile: photo, price, title, brand/size/condition, status badge and favourite toggle.",
  category: "marketplace",
  whenToUse: ["Anywhere a listing is shown in a feed, search results, a seller's wardrobe or 'similar items'."],
  whenNotToUse: [
    { rule: "Do not rebuild a listing tile from Card, img and Text.", instead: "Use ItemCard; price formatting, clamping and the favourite button's a11y are built in." },
    { rule: "Do not format prices yourself.", instead: "Pass `price` as a number and `currency`; ItemCard formats it." },
    { rule: "Do not use for an order line in checkout.", instead: "Use Card + Stack + Text." },
  ],
  composition: [
    "Grids: Stack direction=\"row\" wrap gap={4}, each ItemCard inside a fixed-width wrapper (e.g. 180px).",
    "Pass status through `badge={<Badge tone=\"critical\">Sold</Badge>}`.",
    "Provide `href` so the title becomes the link; don't wrap the card in another <a>.",
  ],
  a11y: [
    "imageAlt is required; describe the garment.",
    "The favourite button gets an aria-label and aria-pressed automatically.",
  ],
  examples: [
    {
      title: "Listing with badge and favourite",
      code: `<ItemCard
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
/>`,
    },
  ],
  related: ["Badge", "Stack"],
};
