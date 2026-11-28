// Flat garment illustrations as data: URIs, so the showcase needs no photos.
type Kind = "shirt" | "dress" | "jeans" | "knit" | "coat" | "shoes";

const shapes: Record<Kind, (c: string, d: string) => string> = {
  shirt: (c, d) =>
    `<path d="M95 60l-45 22-20 60 28 10 12-30v128h100V122l12 30 28-10-20-60-45-22c-6 14-20 22-25 22s-19-8-25-22z" fill="${c}"/>` +
    `<path d="M120 82v178" stroke="${d}" stroke-width="3"/>` +
    [110, 140, 170, 200, 230].map((y) => `<circle cx="126" cy="${y}" r="3" fill="${d}"/>`).join(""),
  dress: (c, d) =>
    `<path d="M100 50h40l8 40-8 30 50 150H50l50-150-8-30z" fill="${c}"/>` +
    `<path d="M92 120h56" stroke="${d}" stroke-width="5"/>`,
  jeans: (c, d) =>
    `<path d="M78 50h84l16 230h-46l-12-160-12 160H62z" fill="${c}"/>` +
    `<path d="M78 66h84M120 66v40M92 66c0 20 8 30 20 32M148 66c0 20-8 30-20 32" stroke="${d}" stroke-width="3" fill="none"/>`,
  knit: (c, d) =>
    `<path d="M92 56l-44 24-26 110 30 8 18-60v122h100V138l18 60 30-8-26-110-44-24c-6 16-18 24-28 24s-22-8-28-24z" fill="${c}"/>` +
    [120, 150, 180, 210, 240].map((y) => `<path d="M72 ${y}h96" stroke="${d}" stroke-width="2" stroke-dasharray="4 5"/>`).join("") +
    `<path d="M120 80v180" stroke="${d}" stroke-width="3"/>`,
  coat: (c, d) =>
    `<path d="M92 46l-40 20-24 190 30 6 16-110v134h92V152l16 110 30-6-24-190-40-20-28 60z" fill="${c}"/>` +
    `<path d="M92 46l28 60 28-60M120 106v180M80 180h80" stroke="${d}" stroke-width="3" fill="none"/>` +
    [140, 200].map((y) => `<circle cx="108" cy="${y}" r="4" fill="${d}"/><circle cx="132" cy="${y}" r="4" fill="${d}"/>`).join(""),
  shoes: (c, d) =>
    `<path d="M30 190c0-30 10-50 30-50 15 0 25 20 50 26 20 5 40 6 46 20v24H30z" fill="${c}"/>` +
    `<path d="M84 170c10 4 20 6 30 6" stroke="${d}" stroke-width="3"/><path d="M30 214h126" stroke="${d}" stroke-width="6"/>` +
    `<path d="M90 150c0-30 10-50 30-50 15 0 25 20 50 26 20 5 40 6 46 20v24H90z" fill="${c}" opacity=".85"/>` +
    `<path d="M90 174h126" stroke="${d}" stroke-width="6"/>`,
};

export function garment(kind: Kind, colour: string, shade: string, ground: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320">` +
    `<rect width="240" height="320" fill="${ground}"/>` +
    `<ellipse cx="120" cy="300" rx="80" ry="8" fill="#1C1A17" opacity=".07"/>` +
    shapes[kind](colour, shade) +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
