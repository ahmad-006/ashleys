"use client";

import { useRef, useState, useEffect } from "react";
import SectionHeader from "@/components/ui/SectionHeader";
import CatalogueCard from "@/components/products/CatalogueCard";
import Container from "@/components/ui/Container";

/**
 * NowShowingRail ("II. Now Showing")
 * Spec §5.5:
 * - Background: --paper-2 (#EFE9DE).
 * - Section header with Roman numeral II.
 * - CSS native scroll-snap rail of CatalogueCards (4.3 visible on desktop, right bleed).
 * - Accessible 44px navigation arrows (disabled at scroll ends).
 * - 2px scroll progress bar at bottom showing position.
 * - No autoplay.
 */
export default function NowShowingRail({
  title = "Now Showing",
  subcopy = "Drop No. 07 · Archival textile, fragrance, and bespoke leather releases.",
  products = [],
}) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Fallback authentic catalog products if DB is empty
  const defaultProducts = [
    {
      id: "ns-01",
      lotNumber: 1,
      name: "Giza 87 Egyptian Royal Latha Fabric",
      brand: "Heritage Weaves",
      slug: "royal-latha-giza-87-egyptian-cotton",
      price: 18500,
      compareAtPrice: 24000,
      inventoryCount: 4,
      isFeatured: true,
      materialProvenance: "Giza 87 · 2-ply · Alexandria",
      imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    },
    {
      id: "ns-02",
      lotNumber: 2,
      name: "Handmade Norzi Chappal (Double Sole Buff Calf)",
      brand: "Peshawar Atelier",
      slug: "handmade-norzi-chappal",
      price: 12500,
      compareAtPrice: null,
      inventoryCount: 8,
      materialProvenance: "Buff Calfskin · Solid Brass · Peshawar",
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
    },
    {
      id: "ns-03",
      lotNumber: 3,
      name: "Pure Taif Rose & Ambergris Attar (12ml Flacon)",
      brand: "Ashley's Parfumerie",
      slug: "cambodian-dehn-al-oudh-1998",
      price: 28000,
      compareAtPrice: 35000,
      inventoryCount: 2,
      isFeatured: true,
      materialProvenance: "Taif Rose Petals · Wild Ambergris · Taif",
      imageUrl: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80",
    },
    {
      id: "ns-04",
      lotNumber: 4,
      name: "Kashmir Hand-Embroidered Zari Tilla Pashmina",
      brand: "Swat Weavers",
      slug: "hand-spun-pashmina-sozni-doshalla",
      price: 45000,
      compareAtPrice: 55000,
      inventoryCount: 3,
      materialProvenance: "Changthangi Cashmere · Silver Zari · Swat",
      imageUrl: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80",
    },
    {
      id: "ns-05",
      lotNumber: 5,
      name: "Full-Grain Waxed Buffalo Duffle Bag",
      brand: "Leatherworks",
      slug: "royal-boski-silk-10-pound",
      price: 24000,
      compareAtPrice: null,
      inventoryCount: 6,
      materialProvenance: "Waxed Buffalo Hide · Brass Hardware · Gujranwala",
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    },
  ];

  const items = products && products.length > 0 ? products : defaultProducts;

  const updateScrollState = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);

    const totalScrollable = scrollWidth - clientWidth;
    if (totalScrollable > 0) {
      setScrollProgress((scrollLeft / totalScrollable) * 100);
    }
  };

  useEffect(() => {
    updateScrollState();
  }, [items]);

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const { clientWidth } = scrollRef.current;
    const scrollAmount = direction === "left" ? -clientWidth * 0.75 : clientWidth * 0.75;
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  return (
    <section className="w-full bg-[#EFE9DE] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header with Arrows */}
        <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-4 mb-8 sm:mb-12">
          <SectionHeader
            numeral="II."
            title={title}
            subcopy={subcopy}
            viewAllLink="/all-products"
            viewAllText="View Full Catalogue →"
            className="mb-0 md:mb-0 flex-1"
          />

          {/* Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-2 self-end md:self-baseline shrink-0">
            <button
              type="button"
              onClick={() => handleScroll("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
              className="w-11 h-11 flex items-center justify-center border border-[#DDD5C5] bg-[#F7F3EC] text-[#16130F] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white active:bg-[#DDD5C5] transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleScroll("right")}
              disabled={!canScrollRight}
              aria-label="Scroll right"
              className="w-11 h-11 flex items-center justify-center border border-[#DDD5C5] bg-[#F7F3EC] text-[#16130F] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white active:bg-[#DDD5C5] transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scroll-Snap Rail */}
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          className="flex gap-6 sm:gap-8 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory -mx-4 px-4 sm:-mx-8 sm:px-8 lg:-mx-16 lg:px-16 scroll-pl-4 sm:scroll-pl-8 lg:scroll-pl-16 pb-4"
          role="region"
          aria-roledescription="carousel"
          aria-label="Now Showing Products"
        >
          {items.map((product, idx) => (
            <div
              key={product.id || idx}
              className="w-[280px] sm:w-[320px] lg:w-[340px] shrink-0 snap-start"
              role="group"
              aria-roledescription="slide"
            >
              <CatalogueCard product={product} lotNumber={product.lotNumber || idx + 1} />
            </div>
          ))}
        </div>

        {/* 2px Scroll Progress Track Indicator */}
        <div className="w-full max-w-[280px] sm:max-w-xs h-[2px] bg-[#DDD5C5] mt-8 mx-auto sm:mx-0 overflow-hidden">
          <div
            className="h-full bg-[#16130F] transition-all duration-300 ease-out"
            style={{ width: `${Math.max(15, scrollProgress)}%` }}
          />
        </div>

      </Container>
    </section>
  );
}
