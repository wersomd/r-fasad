import { CategoryIcon } from "./icons";

/**
 * Renders the product photo when an image URL is set, otherwise a clean,
 * on-brand SVG-style placeholder (blueprint grid + category icon).
 */
export function ProductImage({
  image,
  name,
  icon = "facade",
  className = "",
  iconClassName = "h-16 w-16",
}: {
  image?: string;
  name: string;
  icon?: string;
  className?: string;
  iconClassName?: string;
}) {
  if (image && image.trim()) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={image}
        alt={name}
        className={`h-full w-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`slab-light relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
    >
      <div className="slab-light-seams absolute inset-0" />
      <CategoryIcon
        name={icon}
        strokeWidth={1.2}
        className={`relative text-ink/25 ${iconClassName}`}
      />
      <span className="absolute bottom-2.5 right-3 font-display text-[10px] font-medium tracking-tight text-ink/30">
        R-Fasad
      </span>
    </div>
  );
}
