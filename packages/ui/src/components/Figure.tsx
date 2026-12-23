import type { ReactNode } from "react";
import { cx } from "../internal.ts";

export interface FigureProps {
  src: string;
  /** Describe what the image shows. */
  alt: string;
  /** Intrinsic width in px. With `height`, reserves the space so the page does not jump. */
  width: number;
  /** Intrinsic height in px. */
  height: number;
  /** Visible caption under the image. */
  caption?: ReactNode;
  /** Load straight away instead of when scrolled near. Only for images visible on arrival. */
  eager?: boolean;
  className?: string;
}

export function Figure({ src, alt, width, height, caption, eager = false, className }: FigureProps) {
  return (
    <figure className={cx("gija-figure", className)}>
      <img className="gija-figure__image" src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" />
      {caption && <figcaption className="gija-figure__caption">{caption}</figcaption>}
    </figure>
  );
}
