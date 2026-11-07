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
      <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-4">
        {/* Left: Numeral + Brass Rule + Title */}
        <div className="flex items-baseline gap-3 sm:gap-4 flex-1">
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
            className={`h-[1px] shrink-0 self-center transition-all duration-700 w-12 sm:w-20 md:w-28 max-w-[160px] ${
              isDark ? "bg-[#B08D4F]/60" : "bg-[#B08D4F]"
            }`}
          />

          <h2
            className={`font-serif text-3xl sm:text-4xl md:text-[42px] lg:text-5xl font-normal tracking-tight leading-[1.1] ${
              isDark ? "text-[#F7F3EC]" : "text-[#16130F]"
            }`}
          >
            {title}
          </h2>
        </div>

        {/* Right: View All Link */}
        {viewAllLink && (
          <Link
            href={viewAllLink}
            className={`group inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-sans font-medium uppercase tracking-[0.14em] self-start md:self-baseline shrink-0 transition-colors ${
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

      {/* Optional subcopy */}
      {subcopy && (
        <p
          className={`mt-2.5 sm:mt-3 text-sm md:text-base font-light max-w-2xl leading-relaxed ${
            isDark ? "text-stone-300" : "text-[#4F4A42]"
          }`}
        >
          {subcopy}
        </p>
      )}
    </div>
  );
}
