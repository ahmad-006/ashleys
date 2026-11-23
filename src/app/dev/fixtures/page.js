import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import PriceBlock from "@/components/ui/PriceBlock";
import Badge from "@/components/ui/Badge";
import StockMeter from "@/components/ui/StockMeter";
import CatalogueCard from "@/components/products/CatalogueCard";
import Link from "next/link";

export const metadata = {
  title: "Ashley's — Dev Test Fixtures & Edge Cases",
  description:
    "Data-agnostic edge-case stress test suites verifying UI resilience across extreme titles, prices, scarcity states, and image fallbacks.",
};

export default function DevFixturesPage() {
  // Test Data Fixtures for Case A (Title Clamping)
  const titleFixtures = [
    {
      label: "Short Title (3 Words)",
      wordCount: 3,
      name: "Fine Silk Shawl",
      subtitle: "Archival Weave · Hand Loomed",
      price: 12500,
    },
    {
      label: "Medium Title (7 Words)",
      wordCount: 7,
      name: "Royal Latha Extra-Long Staple Egyptian Cotton",
      subtitle: "Bespoke Atelier · Alexandria Giza 87",
      price: 18500,
    },
    {
      label: "Marathon Title (25 Words)",
      wordCount: 25,
      name: "Extraordinarily Rare Bespoke 4-Ply Hand-Spun Pashmina Wool Shawl with Intricate Double-Sided Kashan Floral Embroidery Crafted Exclusively for Royal Ceremonial Durbar Gatherings Across Imperial Punjab",
      subtitle: "Imperial Atelier · Master Artisan Archive",
      price: 145000,
    },
  ];

  // Test Data Fixtures for Case C (Extreme Prices)
  const priceFixtures = [
    {
      label: "Micro Budget Entry",
      price: 999,
      compareAtPrice: 1499,
      description: "Archival Horn Button Set (6-Piece)",
    },
    {
      label: "Accessible Luxury Entry",
      price: 4500,
      compareAtPrice: 6000,
      description: "Mercerized Pima Cotton Pocket Square",
    },
    {
      label: "Standard Catalogue Benchmark",
      price: 18500,
      compareAtPrice: 24000,
      description: "Royal Latha Giza 87 Unstitched Suit",
    },
    {
      label: "High-Tier Atelier Creation",
      price: 185000,
      compareAtPrice: 220000,
      description: "Hand-Embroidered Zardozi Raw Silk Formal",
    },
    {
      label: "Extreme Museum Heritage Lot",
      price: 4500000,
      compareAtPrice: 5200000,
      description: "Antique Kashan Silk Carpet c. 1912 Guild Vault",
    },
  ];

  // Test Data Fixtures for Case D (Scarcity States)
  const scarcityFixtures = [
    {
      label: "Sold Out (0 Units)",
      inventory: 0,
      total: 12,
      badge: "sold_out",
      note: "Disables Add-to-bag, renders ink overlay and 'Notify Me' CTA",
    },
    {
      label: "Critical Scarcity (1 Unit Left)",
      inventory: 1,
      total: 10,
      badge: "low",
      note: "Urgent gold warning with active 2px StockMeter bar",
    },
    {
      label: "Low Stock (4 Units Left)",
      inventory: 4,
      total: 10,
      badge: "low",
      note: "Standard scarcity trigger (threshold <= 10 units)",
    },
    {
      label: "Normal Inventory (500 Units)",
      inventory: 500,
      total: 500,
      badge: null,
      note: "Standard stock state without scarcity warning or meter",
    },
  ];

  // Test Data Fixtures for Case E (Full CatalogueCard Grid)
  const cardFixtures = [
    {
      id: "fx-01",
      slug: "fine-silk-pocket-square",
      lotNumber: 101,
      name: "Fine Silk Square",
      brand: "Lahore Atelier",
      materialProvenance: "100% Pure Mulberry Silk · Hand-Rolled Hem",
      price: 999,
      compareAtPrice: 1500,
      inventoryCount: 50,
      imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    },
    {
      id: "fx-02",
      slug: "marathon-title-embroidered-pashmina-durbar-shawl",
      lotNumber: 102,
      name: "Extraordinarily Rare Bespoke 4-Ply Hand-Spun Pashmina Wool Shawl with Intricate Double-Sided Kashan Floral Embroidery Crafted Exclusively for Royal Ceremonial Durbar Gatherings Across Imperial Punjab",
      brand: "Imperial Guild",
      materialProvenance: "Grade-A Himalayan Pashmina · Double Kashan Stitch",
      price: 185000,
      compareAtPrice: 220000,
      inventoryCount: 15,
      imageUrl: "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&q=80",
    },
    {
      id: "fx-03",
      slug: "broken-image-fallback-test-piece",
      lotNumber: 103,
      name: "Missing Image Fallback Shawl",
      brand: "Heritage Weaves",
      materialProvenance: "Raw Organic Cotton · Hand Spun Yarn",
      price: 16500,
      compareAtPrice: null,
      inventoryCount: 8,
      imageUrl: "", // Missing image triggers fallbackCardImage
    },
    {
      id: "fx-04",
      slug: "extreme-price-antique-kashan-carpet",
      lotNumber: 104,
      name: "Antique Kashan Silk Carpet Lot",
      brand: "Guild Masterpiece",
      materialProvenance: "Pure Silk Foundation · 1,200 Knots Per Sq Inch",
      price: 4500000,
      compareAtPrice: 5200000,
      inventoryCount: 1,
      imageUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80",
    },
    {
      id: "fx-05",
      slug: "scarcity-four-units-royal-latha",
      lotNumber: 105,
      name: "Royal Latha Extra-Long Staple",
      brand: "Atelier Guild",
      materialProvenance: "100% Giza 87 Egyptian Cotton · Liquid Mercerized",
      price: 18500,
      compareAtPrice: 24000,
      inventoryCount: 4, // Triggers StockMeter (4 of 10)
      imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80",
    },
    {
      id: "fx-06",
      slug: "sold-out-archival-velvet-sherwani",
      lotNumber: 106,
      name: "Archival Silk Velvet Sherwani",
      brand: "Royal Wardrobe",
      materialProvenance: "Midnight Black Silk Velvet · Gilded Button Hallmark",
      price: 295000,
      compareAtPrice: null,
      inventoryCount: 0, // Triggers Sold Out overlay & badge
      imageUrl: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80",
    },
  ];

  return (
    <main className="w-full min-h-screen bg-[#F7F3EC] text-[#16130F] pb-24">
      {/* Top Banner & Navigation */}
      <div className="border-b border-[#DDD5C5] bg-[#EFE9DE]/60 py-4">
        <Container className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#675F54]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#1F6B4A]" />
            <span>Dev Fixtures & Stress Suite</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-[#16130F] transition-colors">
              Home
            </Link>
            <Link href="/dev/styleguide" className="hover:text-[#16130F] transition-colors">
              Styleguide
            </Link>
            <Link href="/collections" className="hover:text-[#16130F] transition-colors">
              The Catalogue
            </Link>
          </div>
        </Container>
      </div>

      <Container className="pt-12 sm:pt-16">
        {/* Page Title & Intro */}
        <div className="border-b border-[#DDD5C5] pb-8 mb-16">
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-[#7F5F33] block mb-2 font-mono">
            Phase 7 Verification Suite
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#16130F] font-normal tracking-tight">
            Data-Agnostic Edge-Case Fixtures
          </h1>
          <p className="text-[#4F4A42] text-sm sm:text-base mt-3 max-w-3xl font-light leading-relaxed">
            Stress-testing the luxury auction lot book against real-world data extremes: title line
            clamping, missing image fallbacks, extreme pricing spreads (Rs 999 to Rs 4,500,000), and
            precise real-time inventory scarcity meters.
          </p>
        </div>

        {/* =========================================================================
            CASE A: Title Lengths & 2-Line Clamping
           ========================================================================= */}
        <section className="mb-20">
          <SectionHeader
            numeral="I."
            title="Case A: Title Lengths & Clamping"
            subcopy="Comparing 3-word title against 25-word marathon title. Enforces line-clamp-2 with reserved min-height (min-h-[2.6rem]) to prevent ragged card alignment."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {titleFixtures.map((item, idx) => (
              <div
                key={idx}
                className="border border-[#DDD5C5] bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#DDD5C5]/60">
                    <span className="font-mono text-xs uppercase text-[#7F5F33] font-semibold">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-[#675F54] tabular-nums">
                      {item.wordCount} Words
                    </span>
                  </div>

                  {/* Render simulated card title block */}
                  <div className="py-2">
                    <span className="text-[11px] font-mono text-[#675F54] block mb-1">
                      Target Element: h3.line-clamp-2.min-h-[2.6rem]
                    </span>
                    <h3 className="font-sans text-[15px] font-medium text-[#16130F] leading-[1.3] line-clamp-2 min-h-[2.6rem] bg-[#F7F3EC] p-2 border border-dashed border-[#DDD5C5]">
                      {item.name}
                    </h3>
                  </div>

                  <p className="text-xs text-[#7F5F33] font-medium mt-2 truncate">
                    {item.subtitle}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#DDD5C5]/60 flex items-center justify-between">
                  <PriceBlock price={item.price} size="sm" />
                  <span className="text-[11px] font-mono text-[#1F6B4A] bg-[#E1F0E7] px-2 py-0.5">
                    Clamped Safe
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            CASE B: Missing / Broken Image Fallback
           ========================================================================= */}
        <section className="mb-20">
          <SectionHeader
            numeral="II."
            title="Case B: Image Fallback Architecture"
            subcopy="Graceful degradation when imagery is null, empty, or unresolvable. Shows DoubleRuleFrame framing device with museum placeholder state."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Valid Master Plate */}
            <div className="border border-[#DDD5C5] bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs uppercase text-[#1F6B4A] font-semibold">
                  Valid Photography State
                </span>
                <span className="font-mono text-xs text-[#675F54]">Aspect 4:5 Portrait</span>
              </div>

              <div className="w-full max-w-sm mx-auto">
                <DoubleRuleFrame offset={6}>
                  <div className="relative aspect-[4/5] w-full bg-[#EFE9DE] overflow-hidden flex items-center justify-center">
                    <img
                      src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80"
                      alt="Valid Product Example"
                      className="object-cover w-full h-full"
                    />
                    <div className="absolute top-3 left-3 bg-[#F7F3EC]/95 border border-[#DDD5C5] px-2 py-0.5 font-mono text-[11px] text-[#675F54]">
                      No. 042
                    </div>
                  </div>
                </DoubleRuleFrame>
                <div className="mt-4 text-center">
                  <p className="font-serif text-lg text-[#16130F]">
                    Heritage Pashmina Wool
                  </p>
                  <p className="text-xs font-mono text-[#675F54]">Verified High-Res Asset</p>
                </div>
              </div>
            </div>

            {/* Fallback Missing Image Placeholder */}
            <div className="border border-[#DDD5C5] bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs uppercase text-[#7A4F00] font-semibold">
                  Missing Image Fallback (Empty / Null)
                </span>
                <span className="font-mono text-xs text-[#675F54]">Graceful Museum Monogram</span>
              </div>

              <div className="w-full max-w-sm mx-auto">
                <DoubleRuleFrame offset={6}>
                  <div className="relative aspect-[4/5] w-full bg-[#EFE9DE] overflow-hidden flex flex-col items-center justify-center p-8 text-center border border-[#DDD5C5]">
                    {/* Archival Monogram Seal */}
                    <div className="w-20 h-20 border border-[#B08D4F] flex flex-col items-center justify-center p-2 mb-4 bg-[#F7F3EC]">
                      <span className="font-serif text-3xl text-[#7F5F33]">A</span>
                      <span className="text-[9px] font-mono tracking-widest uppercase text-[#7F5F33]">
                        Guild
                      </span>
                    </div>

                    <span className="font-serif text-base text-[#16130F] mb-1">
                      Archival Plate Reserved
                    </span>
                    <span className="text-xs font-mono text-[#675F54] max-w-[200px]">
                      High-resolution catalog scan pending master guild inspection
                    </span>

                    <div className="absolute top-3 left-3 bg-[#F7F3EC]/95 border border-[#DDD5C5] px-2 py-0.5 font-mono text-[11px] text-[#675F54]">
                      No. 099
                    </div>
                  </div>
                </DoubleRuleFrame>
                <div className="mt-4 text-center">
                  <p className="font-serif text-lg text-[#16130F]">
                    Unimaged Archival Lot
                  </p>
                  <p className="text-xs font-mono text-[#675F54]">Zero Broken-Image Layout Shift</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CASE C: Extreme Prices (Rs 999 vs Rs 4,500,000)
           ========================================================================= */}
        <section className="mb-20">
          <SectionHeader
            numeral="III."
            title="Case C: Extreme Price Formatting"
            subcopy="Verified PriceBlock primitive rendering across PKR range (Rs 999 to Rs 4,500,000) with tabular lining numerals, strike-through compare price, and discount chip."
          />

          <div className="space-y-6">
            {/* Light Canvas Matrix */}
            <div className="border border-[#DDD5C5] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs uppercase tracking-wider text-[#7F5F33] font-semibold block mb-4">
                Light Surface Matrix (Standard Paper Canvas)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {priceFixtures.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#F7F3EC] border border-[#DDD5C5] flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#675F54] block mb-1">
                        {item.label}
                      </span>
                      <p className="text-xs text-[#16130F] font-medium mb-3 line-clamp-1">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#DDD5C5]/60">
                      <PriceBlock
                        price={item.price}
                        compareAtPrice={item.compareAtPrice}
                        size="md"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dark Canvas Matrix (The Vault Forest Surface) */}
            <div className="border border-[#1D2A24] bg-[#1D2A24] p-6 sm:p-8 text-[#F7F3EC]">
              <span className="font-mono text-xs uppercase tracking-wider text-[#B08D4F] font-semibold block mb-4">
                Dark Surface Matrix (The Vault · --forest)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {priceFixtures.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#26362E] border border-white/10 flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase text-stone-400 block mb-1">
                        {item.label}
                      </span>
                      <p className="text-xs text-[#F7F3EC] font-medium mb-3 line-clamp-1">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <PriceBlock
                        price={item.price}
                        compareAtPrice={item.compareAtPrice}
                        size="md"
                        isDark={true}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CASE D: Scarcity & Inventory States
           ========================================================================= */}
        <section className="mb-20">
          <SectionHeader
            numeral="IV."
            title="Case D: Scarcity States & StockMeter"
            subcopy="Single stock rule (Spec PC-1): StockMeter 2px bar renders only when inventory <= 10. Out-of-stock switches to Sold Out badge and disabled state."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {scarcityFixtures.map((item, idx) => (
              <div
                key={idx}
                className="border border-[#DDD5C5] bg-white p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#DDD5C5]/60">
                    <span className="font-mono text-xs uppercase text-[#7F5F33] font-semibold">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-[#675F54] tabular-nums">
                      {item.inventory} Units
                    </span>
                  </div>

                  {/* Badge Display */}
                  <div className="mb-4">
                    <span className="text-[10px] font-mono text-[#675F54] block mb-1.5 uppercase">
                      Badge Resolver:
                    </span>
                    {item.badge ? (
                      <Badge
                        type={item.badge}
                        remaining={item.inventory}
                        discountPercent={item.badge === "sale" ? 20 : undefined}
                      />
                    ) : (
                      <span className="text-xs font-mono text-[#1F6B4A] bg-[#E1F0E7] px-2 py-1 inline-block">
                        Normal Stock (No Badge)
                      </span>
                    )}
                  </div>

                  {/* StockMeter Component Display */}
                  <div className="mb-4">
                    <span className="text-[10px] font-mono text-[#675F54] block mb-1.5 uppercase">
                      2px Progress Meter:
                    </span>
                    {item.inventory > 0 && item.inventory <= 10 ? (
                      <div className="p-3 bg-[#EFE9DE] border border-[#DDD5C5]">
                        <StockMeter
                          remaining={item.inventory}
                          total={item.total}
                          showProgress={true}
                        />
                      </div>
                    ) : item.inventory === 0 ? (
                      <div className="p-3 bg-[#16130F] text-[#F7F3EC] text-xs font-mono uppercase tracking-wider text-center">
                        Lot Inactive / Archive
                      </div>
                    ) : (
                      <div className="p-3 bg-[#F7F3EC] border border-[#DDD5C5] text-xs font-mono text-[#675F54]">
                        Meter Suppressed (Stock &gt; 10)
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs font-mono text-[#675F54] pt-3 border-t border-[#DDD5C5]/60">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            CASE E: Full Edge-Case CatalogueCard Grid
           ========================================================================= */}
        <section className="mb-16">
          <SectionHeader
            numeral="V."
            title="Case E: Single-Source CatalogueCard Grid"
            subcopy="The live single-source CatalogueCard component subjected to all edge cases simultaneously. Demonstrates 1:1 grid alignment, 4:5 image ratio, and uniform button baselines."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 items-stretch">
            {cardFixtures.map((prod) => (
              <CatalogueCard key={prod.id} product={prod} lotNumber={prod.lotNumber} />
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
