// Plausible output from an agent that only knows the export names.
import { useState } from "react";
import { ItemCard, Badge, Stack } from "@gija/ui";

const items = [
  { id: 1, title: "Wool overshirt", brand: "COS", size: "M", price: "€24.50", status: "sold" },
  { id: 2, title: "Linen dress", brand: "Arket", size: "S", price: "€18.00", status: "reserved" },
  { id: 3, title: "501 jeans", brand: "Levi's", size: "W30", price: "€28.00" },
  { id: 4, title: "Knit cardigan", brand: "& Other Stories", size: "M", price: "€22.00" },
  { id: 5, title: "Trench coat", brand: "Mango", size: "L", price: "€35.00" },
  { id: 6, title: "Leather loafers", brand: "Zara", size: "39", price: "€20.00" },
];

export default function Wardrobe() {
  const [favs, setFavs] = useState<number[]>([]);
  return (
    <div style={{ padding: 24, fontFamily: "Inter" }}>
      <h2 style={{ fontSize: 24, margin: 0 }}>Anna's wardrobe</h2>
      <p style={{ color: "#888", marginTop: 4 }}>{items.length} items</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {items.map((item) => (
          <ItemCard
            key={item.id}
            title={item.title}
            price={item.price}
            image={`/images/item-${item.id}.jpg`}
            brand={item.brand}
            size={item.size}
            badge={item.status && <Badge color="red">{item.status}</Badge>}
            isFavourite={favs.includes(item.id)}
            onFavourite={() => setFavs([...favs, item.id])}
          />
        ))}
      </div>
    </div>
  );
}
