"use client";

import Link from "next/link";
import Image from "next/image";
import SectionHeader from "@/components/ui/SectionHeader";
import Container from "@/components/ui/Container";

/**
 * ShopByBudget ("V. Shop by Budget")
 * Spec §5.8:
 * - 3 large price plates: Under Rs. 10k, Rs. 10–25k, Rs. 25k+
 * - 4:3 image previews, large numeral price ranges, sublines, and direct category links.
 * - Second row: Curated Gifting Guide pill chips (44px height).
 */
export default function ShopByBudget() {
  const budgetPlates = [
    {
      range: "Under Rs. 10,000",
      tier: "Entry Curations & Daily Essentials",
      subline: "24 pieces available",
      link: "/all-products?max=10000",
      primaryImage: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
      secondaryImage: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
      tag: "Everyday Heritage",
      featuredLot: "Lot No. 012 · Buff Calfskin & Fine Cotton",
    },
    {
      range: "Rs. 10,000 – 25,000",
      tier: "Artisan Suiting & Pure Attars",
      subline: "36 pieces available",
      link: "/all-products?min=10000&max=25000",
      primaryImage: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
      secondaryImage: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80",
      tag: "Collector's Tier",
      featuredLot: "Lot No. 042 · Royal Latha & Distilled Rose",
    },
    {
      range: "Rs. 25,000+",
      tier: "Haute Pashminas & Vintage Oudh",
      subline: "12 rare lots available",
      link: "/all-products?min=25000",
      primaryImage: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80",
      secondaryImage: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80",
      tag: "Masterpiece Tier",
      featuredLot: "Lot No. 088 · Archival Pashmina & Wild Oudh",
    },
  ];

  const giftChips = [
    { label: "For Him (Eastern Suiting)", href: "/all-products?tag=men" },
    { label: "For Her (Luxury Pret)", href: "/all-products?tag=women" },
    { label: "Heirloom Wedding Trousseau", href: "/all-products?tag=wedding" },
    { label: "Haute Fragrance Flacons", href: "/collections/attar-and-fragrance" },
    { label: "Under Rs. 5,000 Gifts", href: "/all-products?max=5000" },
  ];

  return (
    <section className="w-full bg-[#F7F3EC] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header */}
        <SectionHeader
          numeral="V."
          title="Shop by Budget"
          subcopy="Transparent price discovery archived by investment tiers, free of artificial markup."
          viewAllLink="/all-products"
          viewAllText="Price Directory →"
        />

        {/* 3 Large Price Plates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-14">
          {budgetPlates.map((plate) => (
            <Link
              key={plate.range}
              href={plate.link}
              className="group bg-[#EFE9DE] border border-[#DDD5C5] p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:border-[#16130F] hover:shadow-md"
            >
              <div>
                {/* Visual Thumbnail: 4:3 desktop, 16:10 mobile with layered real product previews */}
                <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full bg-[#EFE9DE] border border-[#DDD5C5] mb-6 overflow-hidden flex items-center justify-center p-4">
                  {/* Warm Vignette Background */}
                  <div className="absolute inset-0 bg-radial from-transparent to-[#DDD5C5]/40 pointer-events-none" />

                  {/* Layered Curated Composition (75-80% Width) */}
                  <div className="relative w-full h-full flex items-center justify-center">
                    {/* Underlying Archival Swatch Card (-3° rotation, offset left) */}
                    <div className="absolute w-[68%] h-[88%] bg-white border border-[#DDD5C5] shadow-xs -translate-x-5 -rotate-3 group-hover:-translate-x-7 group-hover:-rotate-4 transition-all duration-500 overflow-hidden z-10">
                      <Image
                        src={plate.secondaryImage}
                        alt={`${plate.range} secondary swatch`}
                        fill
                        sizes="240px"
                        className="object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Primary Hero Curated Plate (+2° rotation, offset right, shadow-md) */}
                    <div className="relative w-[74%] h-[94%] bg-white border border-[#B08D4F]/60 shadow-md translate-x-3 rotate-1 group-hover:translate-x-4 group-hover:scale-105 group-hover:rotate-0 transition-all duration-500 overflow-hidden z-20">
                      <Image
                        src={plate.primaryImage}
                        alt={`${plate.range} featured piece`}
                        fill
                        sizes="280px"
                        className="object-cover transition-transform duration-500"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-[#16130F]/90 backdrop-blur-xs text-[#F7F3EC] text-[9px] font-mono tracking-wider text-center py-1 truncate px-2">
                        {plate.featuredLot}
                      </div>
                    </div>
                  </div>

                  {/* Category Tag Top-Left */}
                  <div className="absolute top-2.5 left-2.5 bg-[#16130F] text-[#F7F3EC] text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 z-30 shadow-xs">
                    {plate.tag}
                  </div>
                </div>

                {/* Price Range Heading */}
                <h3 className="font-serif text-2xl sm:text-3xl text-[#16130F] font-normal tracking-tight mb-2">
                  {plate.range}
                </h3>

                {/* Tier Description */}
                <p className="text-xs sm:text-[13px] font-sans text-[#4F4A42] font-light leading-relaxed mb-4">
                  {plate.tier}
                </p>
              </div>

              {/* Subline and Link */}
              <div className="pt-4 border-t border-[#DDD5C5]/70 flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#675F54] tabular-nums">
                  {plate.subline}
                </span>
                <span className="text-xs font-sans font-semibold uppercase tracking-[0.12em] text-[#16130F] group-hover:text-[#7F5F33] group-hover:translate-x-1 transition-all">
                  View Collection →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Second Row: Gifting Guide Pill Chips (44px Height) */}
        <div className="pt-8 border-t border-[#DDD5C5]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#7F5F33] font-semibold">
              Curated Gift Guides
            </span>
            <span className="text-xs text-[#675F54] font-light">
              Complimentary gift wrapping & numbered packaging with every order.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {giftChips.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="h-11 px-5 rounded-full border border-[#DDD5C5] bg-white text-xs font-sans font-medium text-[#16130F] hover:bg-[#16130F] hover:text-[#F7F3EC] hover:border-[#16130F] transition-all flex items-center justify-center shadow-2xs"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

      </Container>
    </section>
  );
}
