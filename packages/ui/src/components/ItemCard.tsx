import type { ReactNode } from "react";
import { cx, formatPrice } from "../internal.ts";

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
  /** Status shown over the image. Pass a <Badge>. */
  badge?: ReactNode;
  /** Link to the item page. The whole card becomes clickable. */
  href?: string;
  /** Controlled favourite state. Omit both favourite props to hide the heart. */
  favourited?: boolean;
  onFavouriteToggle?: (next: boolean) => void;
  className?: string;
}

export function ItemCard({
  title,
  price,
  currency = "EUR",
  imageSrc,
  imageAlt,
  brand,
  size,
  condition,
  badge,
  href,
  favourited,
  onFavouriteToggle,
  className,
}: ItemCardProps) {
  const meta = [brand, size, condition].filter(Boolean).join(" · ");
  const showFavourite = favourited !== undefined || onFavouriteToggle !== undefined;
  return (
    <article className={cx("gija-item-card", className)}>
      <div className="gija-item-card__media">
        <img className="gija-item-card__image" src={imageSrc} alt={imageAlt} loading="lazy" />
        {badge && <div className="gija-item-card__badge">{badge}</div>}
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
        <h3 className="gija-item-card__title">
          {href ? (
            <a className="gija-item-card__link" href={href}>
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        {meta && <p className="gija-item-card__meta">{meta}</p>}
      </div>
    </article>
  );
}
