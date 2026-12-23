"use client";

import type { ReactNode } from "react";
import { cx, formatPrice } from "../internal.ts";
import { Badge } from "./Badge.tsx";

export interface ItemCardProps {
  /** Listing title, e.g. "Wool overshirt". Clamped to one line. */
  title: string;
  /** Price in major units (24.5 = €24.50). */
  price: number;
  /** ISO 4217 currency code. */
  currency?: string;
  imageSrc: string;
  /** Describe the item, not the photo ("Green wool overshirt, front view"). */
  imageAlt: string;
  brand?: string;
  size?: string;
  condition?: string;
  /** Listing status. Shows a strong label; sold items are dimmed and can't be favourited. */
  status?: "available" | "reserved" | "sold";
  /** Extra label over the image (e.g. "New"). Not for Sold/Reserved: use `status`. Hidden when a status label is shown. */
  badge?: ReactNode;
  /** Heading level of the title: one below the section heading the card sits under. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Link to the item page. The whole card becomes clickable. */
  href?: string;
  /** Controlled favourite state. Omit both favourite props to hide the heart. */
  favourited?: boolean;
  onFavouriteToggle?: (next: boolean) => void;
  className?: string;
}

const statusBadge = {
  sold: <Badge tone="neutral" emphasis="strong">Sold</Badge>,
  reserved: <Badge tone="brand" emphasis="strong">Reserved</Badge>,
} as const;

export function ItemCard({
  title,
  price,
  currency = "EUR",
  imageSrc,
  imageAlt,
  brand,
  size,
  condition,
  status = "available",
  badge,
  headingLevel = 3,
  href,
  favourited,
  onFavouriteToggle,
  className,
}: ItemCardProps) {
  const meta = [brand, size, condition].filter(Boolean).join(" · ");
  const sold = status === "sold";
  const showFavourite = !sold && (favourited !== undefined || onFavouriteToggle !== undefined);
  const label = status === "available" ? badge : statusBadge[status];
  const Heading = `h${headingLevel}` as const;
  return (
    <article className={cx("gija-item-card", sold && "gija-item-card--sold", className)}>
      <div className="gija-item-card__media">
        <img className="gija-item-card__image" src={imageSrc} alt={imageAlt} loading="lazy" />
        {label && <div className="gija-item-card__badge">{label}</div>}
        {showFavourite && (
          <button
            type="button"
            className="gija-item-card__favourite"
            aria-pressed={!!favourited}
            aria-label={favourited ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
            onClick={() => onFavouriteToggle?.(!favourited)}
          >
            <span aria-hidden="true">{favourited ? "♥" : "♡"}</span>
          </button>
        )}
      </div>
      <div className="gija-item-card__body">
        <p className="gija-item-card__price">{formatPrice(price, currency)}</p>
        <Heading className="gija-item-card__title">
          {href ? (
            <a className="gija-item-card__link" href={href}>
              {title}
            </a>
          ) : (
            title
          )}
        </Heading>
        {meta && <p className="gija-item-card__meta">{meta}</p>}
      </div>
    </article>
  );
}
