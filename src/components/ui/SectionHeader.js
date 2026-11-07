import Link from "next/link";

/**
 * SectionHeader
 * Signature catalogue section divider:
 * [brass numeral I.] [thin brass rule ────→] [H2] [right-aligned "View all →"]
 */
export default function SectionHeader({
  numeral = "I.",
  title,
  subcopy,
  viewAllLink,
  viewAllText = "View all →",
  isDark = false,
  className = "",
}) {
  return (
    <div className={`w-full mb-10 md:mb-14 ${className}`}>
      {/* Top Row: Heading and Desktop View All Link aligned on baseline */}
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3 sm:gap-4 min-w-0 flex-1">
          {numeral && (
            <span
              className={`font-serif italic text-xl md:text-2xl shrink-0 select-none ${
                isDark ? "text-[#B08D4F]" : "text-[#7F5F33]"
              }`}
            >
              {numeral}
            </span>
          )}

          <div
            className={`h-[1px] shrink-0 self-center transition-all duration-700 w-8 sm:w-16 md:w-24 max-w-[120px] ${
              isDark ? "bg-[#B08D4F]/60" : "bg-[#B08D4F]"
            }`}
          />

          <h2
            className={`font-serif text-2xl sm:text-3xl md:text-[38px] lg:text-4xl font-normal tracking-tight leading-[1.15] ${
              isDark ? "text-[#F7F3EC]" : "text-[#16130F]"
            }`}
          >
            {title}
          </h2>
        </div>

        {/* Desktop View All strictly locked to Heading Baseline */}
        {viewAllLink && (
          <Link
            href={viewAllLink}
            className={`hidden sm:inline-flex items-baseline gap-1.5 text-xs sm:text-[13px] font-sans font-medium uppercase tracking-[0.14em] shrink-0 transition-colors group ${
              isDark
                ? "text-[#F7F3EC] hover:text-[#B08D4F]"
                : "text-[#16130F] hover:text-[#7F5F33]"
            }`}
          >
            <span className="relative">
              {viewAllText}
              <span
                className={`absolute -bottom-1 left-0 w-0 h-[1px] transition-all duration-300 group-hover:w-full ${
                  isDark ? "bg-[#B08D4F]" : "bg-[#16130F]"
                }`}
              />
            </span>
          </Link>
        )}
      </div>

      {/* Subcopy */}
      {subcopy && (
        <p
          className={`mt-2.5 sm:mt-3 text-sm md:text-base font-light max-w-2xl leading-relaxed ${
            isDark ? "text-stone-300" : "text-[#4F4A42]"
          }`}
        >
          {subcopy}
        </p>
      )}

      {/* Mobile View All (Placed AFTER subcopy so it never sits awkwardly between heading and subcopy) */}
      {viewAllLink && (
        <div className="mt-3.5 sm:hidden">
          <Link
            href={viewAllLink}
            className={`inline-flex items-center gap-1 text-xs font-sans font-medium uppercase tracking-[0.14em] transition-colors ${
              isDark
                ? "text-[#B08D4F] hover:text-[#F7F3EC]"
                : "text-[#7F5F33] hover:text-[#16130F]"
            }`}
          >
            <span>{viewAllText}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
