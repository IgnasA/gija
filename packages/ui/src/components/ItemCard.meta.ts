import type { ComponentMeta } from "../meta-types.ts";

export const meta: ComponentMeta = {
  name: "ItemCard",
  summary: "Marketplace listing tile: photo, price, title, brand/size/condition, sold/reserved status and favourite toggle.",
  category: "marketplace",
  whenToUse: ["Anywhere a listing is shown in a feed, search results, a seller's wardrobe or 'similar items'."],
  whenNotToUse: [
    { rule: "Do not rebuild a listing tile from Card, img and Text.", instead: "Use ItemCard; price formatting, clamping and the favourite button's a11y are built in." },
    { rule: "Do not format prices yourself.", instead: "Pass `price` as a number and `currency`; ItemCard formats it." },
    { rule: "Do not pass Sold or Reserved through `badge`.", instead: "Use `status=\"sold\"` or `status=\"reserved\"`; it adds a strong label, dims sold items and removes their favourite button." },
    { rule: "Do not use for an order line in checkout.", instead: "Use Card + Stack + Text." },
  ],
  composition: [
    "Lay ItemCards out in a Grid. Don't wrap them in fixed-width divs.",
    "Set `headingLevel` one below the heading above the grid: under an h1 page title use headingLevel={2}; under an h2 section use 3 (the default).",
    "Provide `href` so the title becomes the link; don't wrap the card in another <a>.",
  ],
  a11y: [
    "imageAlt is required; describe the garment.",
    "Heading levels must not skip: match `headingLevel` to the page outline.",
    "The favourite button gets an aria-label and aria-pressed automatically.",
  ],
  examples: [
    {
      title: "Wardrobe grid under a page heading",
      code: `<Stack gap={6}>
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
</Stack>`,
    },
  ],
  related: ["Grid", "Badge"],
};
