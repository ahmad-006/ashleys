import Link from "next/link";
import Image from "next/image";

/**
 * CollectionTile Primitive (Spec G-3, IX-1, CP-4)
 * Single-source implementation for collection tiles across The Index and /collections:
 * - Roman numeral lot badge in italic Cormorant brass.
 * - Deep scrim gradient (from-[#16130F] via-[#16130F]/70) ensuring WCAG AA contrast on bright photography (IX-2).
 * - Archival lot count (e.g. "28 Lots Archived").
 * - Fluid hover zoom with 0px sharp binding radius.
 */
export default function CollectionTile({
  category,
  roman,
  isFeature = false,
  aspectRatio = "3/4", // "3/4" | "4/5" | "auto"
  className = "",
}) {
  if (!category) return null;

  const rawImage = category.imageUrl;
  const fallbackImage =
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80";
  const imageSrc =
    rawImage && !rawImage.includes("picsum.photos") && rawImage !== "/logo.png"
      ? rawImage
      : fallbackImage;

  const countDisplay =
    category.count !== undefined
      ? `${category.count} Lots Archived`
      : category._count?.products !== undefined
      ? `${category._count.products} Lots Archived`
      : "Archival Lots";

  const aspectClass =
    aspectRatio === "3/4"
      ? "aspect-[3/4]"
      : aspectRatio === "4/5"
      ? "aspect-[4/5]"
      : "";

  return (
    <Link
      href={`/collections/${category.slug}`}
      className={`group relative w-full bg-[#16130F] border border-[#DDD5C5] overflow-hidden flex flex-col justify-end select-none transition-all duration-300 hover:border-[#16130F] ${
        isFeature
          ? "min-h-[420px] aspect-[4/5] sm:aspect-[4/5] lg:aspect-[4/5.6] p-6 sm:p-10"
          : `${aspectClass} p-5 sm:p-6`
      } ${className}`}
    >
      {/* Background Image with Hover Scale */}
      <Image
        src={imageSrc}
        alt={category.name}
        fill
        sizes={
          isFeature
            ? "(min-width: 1024px) 50vw, 100vw"
            : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        }
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Deepened Contrast Scrim Overlay (Spec IX-2: Prevents text washout on bright photos) */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#16130F] via-[#16130F]/65 to-[#16130F]/15 pointer-events-none transition-opacity duration-300 group-hover:from-[#16130F]/95" />

      {/* Text Layer */}
      <div className="relative z-10 flex flex-col text-[#F7F3EC]">
        {/* Roman Numeral Lot Header */}
        {roman && (
          <span className="font-serif italic text-lg sm:text-xl text-[#B08D4F] mb-1">
            {roman}
          </span>
        )}

        {/* Title */}
        <h3
          className={`font-serif text-[#F7F3EC] font-normal tracking-tight mb-2 leading-[1.15] ${
            isFeature ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl sm:text-2xl"
          }`}
        >
          {category.name}
        </h3>

        {/* Microcopy & CTA */}
        <div className="flex items-center justify-between pt-1 border-t border-white/20">
          <span className="font-mono text-[11px] uppercase tracking-wider text-stone-300">
            {countDisplay}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-sans uppercase tracking-[0.16em] text-[#B08D4F] font-semibold group-hover:translate-x-1 transition-transform">
            <span>Explore</span>
            <span>→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * CollectionTileSkeleton
 * Loading placeholder matching the CollectionTile geometry.
 */
export function CollectionTileSkeleton({
  isFeature = false,
  aspectRatio = "3/4",
  className = "",
}) {
  const aspectClass =
    aspectRatio === "3/4"
      ? "aspect-[3/4]"
      : aspectRatio === "4/5"
      ? "aspect-[4/5]"
      : "";

  return (
    <div
      className={`w-full bg-[#E6DFD0] border border-[#DDD5C5] animate-pulse flex flex-col justify-end p-6 ${
        isFeature ? "min-h-[420px] aspect-[4/5] sm:aspect-[4/5] lg:aspect-[4/5.6]" : aspectClass
      } ${className}`}
    >
      <div className="space-y-3">
        <div className="h-4 w-12 bg-[#DDD5C5]" />
        <div className="h-6 w-3/4 bg-[#DDD5C5]" />
        <div className="h-3 w-1/2 bg-[#DDD5C5]" />
      </div>
    </div>
  );
}
