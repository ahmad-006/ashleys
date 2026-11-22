import Link from "next/link";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import CollectionTile from "@/components/categories/CollectionTile";

/**
 * Helper to layout tiles gracefully and prevent orphan slots (Spec CP-3):
 * If total count is odd (e.g. 7 or 9), the first featured tile spans 2 columns
 * on medium and large screens, creating an intentional editorial hierarchy.
 */
function getTileSpanClass(index, totalCount) {
  if (totalCount % 2 !== 0 && index === 0) {
    return "sm:col-span-2 lg:col-span-2";
  }
  return "";
}

/**
 * CategoryGrid (Spec CP-1 to CP-5)
 * Master Collections Grid:
 * - Editorial header with breadcrumbs and live lot count (CP-2).
 * - Single-source CollectionTile integration (CP-4).
 * - Orphan-free responsive grid algorithm (CP-3).
 * - 64px gutters via Container (G-2).
 */
export default function CategoryGrid({
  title = "Curated Collections",
  categories = [],
  hideViewAll = false,
}) {
  const romanNumerals = [
    "I.",
    "II.",
    "III.",
    "IV.",
    "V.",
    "VI.",
    "VII.",
    "VIII.",
    "IX.",
    "X.",
    "XI.",
    "XII.",
  ];

  // Filter out test categories
  const filteredCategories = categories.filter(
    (c) => c.slug && !c.slug.toLowerCase().includes("test")
  );

  const totalCount = filteredCategories.length;

  return (
    <section className="w-full py-10 sm:py-14 lg:py-16 bg-[#F7F3EC] border-b border-[#DDD5C5]">
      <Container>
        {/* Page Header (Spec CP-2: Breadcrumb, H1, Subcopy, Archival Count) */}
        <div className="mb-10 sm:mb-14 pb-8 border-b border-[#DDD5C5]">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Collections", href: "/collections" },
            ]}
            className="mb-4"
          />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold block mb-2">
                Archival Index · The Departments
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#16130F] font-normal tracking-tight">
                {title}
              </h1>
              <p className="font-sans text-xs sm:text-sm text-[#4F4A42] font-light max-w-xl mt-2 leading-relaxed">
                Master curations catalogued by provenance, raw material standards, and generational artisan guilds.
              </p>
            </div>

            {/* Department Count Pill */}
            <div className="self-start md:self-end">
              <span className="font-mono text-xs text-[#16130F] bg-white border border-[#DDD5C5] px-3.5 py-1.5 shadow-2xs tabular-nums">
                {totalCount} Departments Archived
              </span>
            </div>
          </div>
        </div>

        {/* Collections Grid: Responsive with Orphan Span (Spec CP-3 & CP-4) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 items-stretch">
          {filteredCategories.map((cat, idx) => {
            const roman = romanNumerals[idx % romanNumerals.length];
            const spanClass = getTileSpanClass(idx, totalCount);
            const isFeatureSpan = spanClass.includes("col-span-2");

            return (
              <div key={cat.id || cat.slug} className={spanClass}>
                <CollectionTile
                  category={cat}
                  roman={roman}
                  isFeature={isFeatureSpan}
                  aspectRatio={isFeatureSpan ? "auto" : "3/4"}
                  className="h-full"
                />
              </div>
            );
          })}
        </div>

        {/* View More Button Centered Underneath (if used on home) */}
        {!hideViewAll && (
          <div className="mt-12 md:mt-16 flex justify-center">
            <Link
              href="/collections"
              className="inline-flex items-center justify-center bg-transparent text-[#16130F] border border-[#16130F] h-[52px] px-10 uppercase font-sans text-xs tracking-[0.16em] font-semibold hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors"
            >
              All Curated Collections →
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
