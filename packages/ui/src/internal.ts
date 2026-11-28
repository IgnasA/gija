export type Space = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12;

export const space = (s: Space) => `var(--gija-space-${s})`;

export const cx = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(" ");

export function formatPrice(amount: number, currency = "EUR", locale = "en-IE") {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
}
