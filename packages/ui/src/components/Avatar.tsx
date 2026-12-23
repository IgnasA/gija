import { cx } from "../internal.ts";

export interface AvatarProps {
  /** Person or organisation. Used for the initials and as the accessible name. */
  name: string;
  /** Photo or logo. Initials are shown without one. */
  src?: string;
  size?: "sm" | "md" | "lg";
  /** Hide from screen readers when the name is already written next to it. */
  decorative?: boolean;
  className?: string;
}

const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((w) => [...w][0].toUpperCase()).join("");
};

export function Avatar({ name, src, size = "md", decorative = false, className }: AvatarProps) {
  const cls = cx("gija-avatar", `gija-avatar--${size}`, className);
  if (src) return <img className={cls} src={src} alt={decorative ? "" : name} />;
  return decorative ? (
    <span className={cls} aria-hidden="true">
      {initials(name)}
    </span>
  ) : (
    <span className={cls} role="img" aria-label={name}>
      {initials(name)}
    </span>
  );
}
