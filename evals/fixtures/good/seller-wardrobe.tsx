import { useState } from "react";
import { Badge, ItemCard, Stack, Text } from "@gija/ui";

const items = [
  { id: 1, title: "Wool overshirt", brand: "COS", size: "M", condition: "Very good", price: 24.5, status: "Sold" as const },
  { id: 2, title: "Linen midi dress", brand: "Arket", size: "S", condition: "Good", price: 18, status: "Reserved" as const },
  { id: 3, title: "501 Original jeans", brand: "Levi's", size: "W30", condition: "Very good", price: 28 },
  { id: 4, title: "Chunky knit cardigan", brand: "& Other Stories", size: "M", condition: "New with tags", price: 22 },
  { id: 5, title: "Classic trench coat", brand: "Mango", size: "L", condition: "Good", price: 35 },
  { id: 6, title: "Leather loafers", brand: "Zara", size: "39", condition: "Very good", price: 20 },
];

const statusBadge = { Sold: <Badge tone="critical">Sold</Badge>, Reserved: <Badge tone="brand">Reserved</Badge> };

export default function SellerWardrobe() {
  const [favourites, setFavourites] = useState<Set<number>>(new Set([3]));
  const toggle = (id: number, next: boolean) =>
    setFavourites((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(id);
      else copy.delete(id);
      return copy;
    });

  return (
    <Stack as="section" gap={6} padding={6}>
      <Stack gap={1}>
        <Text as="h2" variant="title">Anna's wardrobe</Text>
        <Text variant="caption" tone="secondary">{items.length} items</Text>
      </Stack>
      <Stack direction="row" wrap gap={4}>
        {items.map((item) => (
          // GIJA-GAP: no Grid component; ItemCard docs recommend a fixed-width wrapper, which the linter flags as inline style.
          <div key={item.id} style={{ width: 180 }}>
            <ItemCard
              title={item.title}
              price={item.price}
              imageSrc={`/images/item-${item.id}.jpg`}
              imageAlt={`${item.title} by ${item.brand}`}
              brand={item.brand}
              size={item.size}
              condition={item.condition}
              href={`/items/${item.id}`}
              badge={item.status && statusBadge[item.status]}
              favourited={favourites.has(item.id)}
              onFavouriteToggle={(next) => toggle(item.id, next)}
            />
          </div>
        ))}
      </Stack>
    </Stack>
  );
}
