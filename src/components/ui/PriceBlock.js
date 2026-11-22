/**
 * PriceBlock Primitive (Spec G-3, PC-3)
 * Single source of truth for luxury currency formatting in PKR:
 * - Always uses tabular lining figures.
 * - Formats numbers cleanly with commas (e.g. Rs. 14,500).
 * - Displays verified compare-at price and discount percentage chip when present.
 */
export default function PriceBlock({
  price,
  compareAtPrice,
  size = "md", // "sm" | "md" | "lg"
  isDark = false,
  className = "",
}) {
  if (price === undefined || price === null) return null;

  const numPrice = Number(price);
  const numCompare = compareAtPrice ? Number(compareAtPrice) : null;
  const hasDiscount = numCompare && numCompare > numPrice;
  const discountPercent = hasDiscount
    ? Math.round(((numCompare - numPrice) / numCompare) * 100)
    : 0;

  const sizeClasses = {
    sm: {
      price: "text-[14px]",
      compare: "text-[12px]",
      chip: "text-[10px] px-1 py-0.5",
    },
    md: {
      price: "text-[15px] sm:text-[16px]",
      compare: "text-[13px]",
      chip: "text-[11px] px-1.5 py-0.5",
    },
    lg: {
      price: "text-[22px] sm:text-[26px]",
      compare: "text-[16px] sm:text-[18px]",
      chip: "text-[12px] px-2 py-1",
    },
  }[size] || sizeClasses.md;

  return (
    <div
      className={`inline-flex items-baseline flex-wrap gap-x-2.5 gap-y-1 font-sans ${className}`}
    >
      {/* Current Active Price */}
      <span
        className={`font-semibold tabular-nums tracking-tight ${sizeClasses.price} ${
          isDark ? "text-[#F7F3EC]" : "text-[#16130F]"
        }`}
      >
        Rs. {numPrice.toLocaleString("en-PK")}
      </span>

      {/* Compare-at Strike Price & Discount Chip */}
      {hasDiscount && (
        <>
          <span
            className={`line-through tabular-nums font-light ${sizeClasses.compare} ${
              isDark ? "text-stone-400" : "text-[#675F54]"
            }`}
          >
            Rs. {numCompare.toLocaleString("en-PK")}
          </span>
          <span
            className={`font-semibold uppercase tracking-wider rounded-none ${sizeClasses.chip} ${
              isDark
                ? "bg-[#B08D4F]/20 text-[#B08D4F] border border-[#B08D4F]/40"
                : "bg-[#F9E6E3] text-[#A8231B] border border-[#A8231B]/20"
            }`}
          >
            −{discountPercent}%
          </span>
        </>
      )}
    </div>
  );
}
