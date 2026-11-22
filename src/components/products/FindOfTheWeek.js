"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useCartStore } from "@/store/useCartStore";
import SectionHeader from "@/components/ui/SectionHeader";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import PlateCaption from "@/components/ui/PlateCaption";
import StockMeter from "@/components/ui/StockMeter";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";

/**
 * FindOfTheWeek ("III. The Find of the Week")
 * Spec §5.6:
 * - Museum-curated spotlight for a single exceptional piece.
 * - Double-rule framed 4:5 plate with interactive pulsing brass hotspots.
 * - Archival spec table, provenance narrative, and live scarcity meter.
 */
export default function FindOfTheWeek({ product }) {
  const [activeHotspot, setActiveHotspot] = useState(null);
  const addItem = useCartStore((state) => state.addItem);

  // Default featured piece if none supplied from CMS
  const spotlightProduct = product || {
    id: "spotlight-01",
    lotNumber: 42,
    name: "Royal Latha Giza 87 Egyptian Cotton",
    maker: "Bespoke Lahore Atelier",
    origin: "Alexandria, Egypt & Lahore, Pakistan",
    material: "100% Extra-Long Staple Giza 87 Cotton",
    finish: "Silken Liquid Luster Mercerization",
    price: 18500,
    compareAtPrice: 24000,
    inventoryCount: 6,
    totalPieces: 120,
    slug: "royal-latha-giza-87-egyptian-cotton",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    story:
      "Spun from rare Giza 87 extra-long staple Egyptian cotton fibers along the Nile Delta, then cold-mercerized for an ethereal liquid handfeel. Each four-meter length is cut individually by senior master tailors.",
  };

  const hotspots = [
    {
      id: 1,
      x: 35,
      y: 40,
      title: "Giza 87 Cotton Fiber",
      desc: "Spun from 42mm extra-long staple Egyptian gossypium barbadense fibers.",
    },
    {
      id: 2,
      x: 65,
      y: 65,
      title: "Archival Selvage",
      desc: "Woven on vintage narrow projectile looms with numbered atelier certification.",
    },
  ];

  const handleAddToCart = () => {
    addItem({
      product: spotlightProduct,
      variant: null,
      quantity: 1,
    });
    toast.success(`${spotlightProduct.name} added to your bag.`, {
      action: {
        label: "View Bag",
        onClick: () => useCartStore.getState().setCartOpen(true),
      },
    });
  };

  return (
    <section className="w-full bg-[#F7F3EC] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header */}
        <SectionHeader
          numeral="III."
          title="The Find of the Week"
          subcopy="A solitary masterpiece selected for exceptional rarity, provenance, and craft."
          viewAllLink={`/product/${spotlightProduct.slug}`}
          viewAllText="View Product →"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column (6 Cols): Double-Rule Framed Plate with Hotspots */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative w-full max-w-[560px] mx-auto">
              <DoubleRuleFrame offset={0}>
                <div className="relative aspect-[4/5] w-full bg-[#16130F] overflow-hidden group">
                  <Image
                    src={spotlightProduct.imageUrl}
                    alt={spotlightProduct.name}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16130F]/60 via-transparent to-transparent pointer-events-none" />

                  {/* Pulsing Brass Hotspots */}
                  {hotspots.map((hs) => (
                    <div
                      key={hs.id}
                      style={{ top: `${hs.y}%`, left: `${hs.x}%` }}
                      className="absolute z-20"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveHotspot(activeHotspot === hs.id ? null : hs.id)
                        }
                        aria-label={hs.title}
                        className="relative w-6 h-6 -ml-3 -mt-3 flex items-center justify-center cursor-pointer group/dot focus-visible:outline-2 focus-visible:outline-[#16130F]"
                      >
                        {/* Ripple animation */}
                        <span className="absolute inset-0 rounded-full bg-[#B08D4F]/40 animate-ping" />
                        <span className="relative w-3.5 h-3.5 rounded-full bg-[#B08D4F] border-2 border-white shadow-md flex items-center justify-center text-[8px] font-bold text-[#16130F]">
                          •
                        </span>
                      </button>

                      {/* Popover Card */}
                      {activeHotspot === hs.id && (
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-60 p-4 bg-white border border-[#DDD5C5] shadow-xl z-30 text-left animate-in fade-in duration-200">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#7F5F33] font-semibold">
                              Archival Detail
                            </span>
                            <button
                              onClick={() => setActiveHotspot(null)}
                              className="text-xs text-[#675F54] hover:text-black"
                            >
                              ✕
                            </button>
                          </div>
                          <h5 className="font-serif text-sm font-semibold text-[#16130F]">
                            {hs.title}
                          </h5>
                          <p className="text-xs text-[#4F4A42] font-light mt-1 leading-relaxed">
                            {hs.desc}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </DoubleRuleFrame>

              {/* Caption */}
              <div className="mt-8 flex justify-between items-baseline">
                <PlateCaption plate="III" title={spotlightProduct.name} subline="Atelier Archive Series" />
                <span className="text-xs font-mono text-[#675F54] tabular-nums font-semibold">
                  No. {String(spotlightProduct.lotNumber).padStart(3, "0")}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (6 Cols): Product Details & Spec Table */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            
            {/* Lot & Provenance Eyebrow */}
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold mb-2">
              No. 042 · Provenance Report
            </span>

            {/* Title */}
            <h3 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-normal leading-[1.1] text-[#16130F] mb-4">
              {spotlightProduct.name}
            </h3>

            {/* Maker & Origin */}
            <p className="text-xs font-sans uppercase tracking-[0.12em] text-[#675F54] font-medium mb-6">
              {spotlightProduct.maker} · {spotlightProduct.origin}
            </p>

            <div className="h-[1px] w-full bg-[#DDD5C5] mb-6" />

            {/* Editorial Story */}
            <p className="font-sans text-base sm:text-lg text-[#4F4A42] font-light leading-relaxed mb-8">
              {spotlightProduct.story}
            </p>

            {/* Archival Specification Table */}
            <div className="border-t border-b border-[#DDD5C5] py-4 mb-8 space-y-2.5 text-xs sm:text-sm font-sans">
              <div className="flex justify-between items-center py-1">
                <span className="text-[#675F54] uppercase tracking-wider text-[11px] font-semibold">
                  Composition
                </span>
                <span className="text-[#16130F] font-medium text-right">
                  {spotlightProduct.material}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-t border-[#DDD5C5]/60">
                <span className="text-[#675F54] uppercase tracking-wider text-[11px] font-semibold">
                  Origin & Weave
                </span>
                <span className="text-[#16130F] font-medium text-right">
                  {spotlightProduct.origin}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-t border-[#DDD5C5]/60">
                <span className="text-[#675F54] uppercase tracking-wider text-[11px] font-semibold">
                  Finish
                </span>
                <span className="text-[#16130F] font-medium text-right">
                  {spotlightProduct.finish}
                </span>
              </div>
            </div>

            {/* Pricing & Stock */}
            <div className="flex items-baseline gap-4 mb-4">
              <span className="font-serif text-3xl sm:text-4xl text-[#16130F] tabular-nums font-normal">
                Rs. {spotlightProduct.price.toLocaleString("en-PK")}
              </span>
              {spotlightProduct.compareAtPrice && (
                <span className="text-sm sm:text-base text-[#675F54] line-through tabular-nums">
                  Rs. {spotlightProduct.compareAtPrice.toLocaleString("en-PK")}
                </span>
              )}
            </div>

            {/* Scarcity Meter */}
            <div className="max-w-md mb-8">
              <StockMeter
                remaining={spotlightProduct.inventoryCount}
                total={spotlightProduct.totalPieces}
              />
            </div>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Button onClick={handleAddToCart} variant="primary" size="lg">
                Add To Bag
              </Button>
              <Button href={`/product/${spotlightProduct.slug}`} variant="secondary" size="lg">
                View Full Documentation →
              </Button>
            </div>

          </div>

        </div>

      </Container>
    </section>
  );
}
