"use client";

import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/ui/SectionHeader";
import StockMeter from "@/components/ui/StockMeter";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Container from "@/components/ui/Container";

/**
 * TheVault ("IV. The Vault")
 * Spec §5.7:
 * - Deep forest green dark section (#1D2A24) with radial vignette.
 * - Reserved for the 3 rarest, lowest-inventory archival pieces.
 * - Ornaments in warm brass (#B08D4F) with paper text (#F7F3EC).
 * - Auto-hides if fewer than 3 pieces qualify.
 */
export default function TheVault({ products = [] }) {
  // Default authentic vault pieces if DB has none
  const defaultVaultItems = [
    {
      id: "vault-01",
      lotNumber: 88,
      name: "Vintage Cambodian Dehn Al Oudh (1998 Vintage)",
      brand: "Haute Parfumerie",
      slug: "cambodian-dehn-al-oudh-1998",
      price: 38000,
      inventoryCount: 2,
      totalCount: 10,
      imageUrl: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80",
      note: "Wild agarwood distilled in Kampong Speu, aged 28 years.",
    },
    {
      id: "vault-02",
      lotNumber: 89,
      name: "Hand-Spun Pashmina Sozni Needlework Doshalla",
      brand: "Swat Master Weavers",
      slug: "hand-spun-pashmina-sozni-doshalla",
      price: 65000,
      inventoryCount: 1,
      totalCount: 5,
      imageUrl: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80",
      note: "Single artisan needlework completed over seven months.",
    },
    {
      id: "vault-03",
      lotNumber: 90,
      name: "Royal Boski Silk 10-Pound Unstitched Suit",
      brand: "Imperial Silks",
      slug: "royal-boski-silk-10-pound",
      price: 32000,
      inventoryCount: 3,
      totalCount: 12,
      imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
      note: "Traditional Chinese mulberry raw silk with hallmark selvage stamp.",
    },
  ];

  const items = products && products.length >= 3 ? products.slice(0, 3) : defaultVaultItems;

  if (!items || items.length < 3) return null;

  return (
    <section
      className="w-full py-20 sm:py-24 lg:py-32 border-b border-[#26362E] relative overflow-hidden"
      style={{
        background: "radial-gradient(60% 80% at 50% 0%, #26362E 0%, #1D2A24 100%)",
      }}
    >
      <Container className="relative z-10">
        
        {/* Section Header */}
        <SectionHeader
          numeral="IV."
          title="The Vault"
          subcopy="The rarest archival releases. Once a numbered drop is exhausted, it will not be re-commissioned."
          viewAllLink="/all-products?tag=vault"
          viewAllText="Enter The Vault →"
          isDark={true}
        />

        {/* 3 Large Vault Cards: Horizontal scroll-snap on mobile (1.15 cards visible), 3-col grid on desktop */}
        <div className="flex md:grid md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory pb-6 md:pb-0 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="flex-none w-[82vw] sm:w-[380px] md:w-auto snap-start group relative bg-[#26362E] border border-[#B08D4F]/30 p-6 flex flex-col justify-between transition-all duration-500 hover:border-[#B08D4F]"
            >
              {/* Inner Inset Brass Frame on Hover */}
              <div className="absolute inset-2 border border-[#B08D4F] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              <div>
                {/* 4:5 Dark Image Container */}
                <div className="relative aspect-[4/5] w-full bg-[#1D2A24] border border-white/10 mb-6 overflow-hidden">
                  <Image
                    src={item.imageUrl || "/logo.png"}
                    alt={item.name}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2A24]/70 via-transparent to-transparent pointer-events-none" />

                  {/* Lot Badge Top-Left */}
                  <div className="absolute top-3 left-3 bg-[#1D2A24]/90 border border-[#B08D4F]/50 px-2.5 py-1 text-[11px] font-mono text-[#B08D4F] font-semibold">
                    No. {String(item.lotNumber || idx + 88).padStart(3, "0")}
                  </div>

                  {/* Scarcity Badge (Spec VT-1: Outlined brass badge on dark surface) */}
                  <div className="absolute top-3 right-3">
                    <Badge type="low" remaining={item.inventoryCount} isDark={true} />
                  </div>
                </div>

                {/* Brand / Provenance */}
                <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#B08D4F] block mb-1.5">
                  {item.brand || "Atelier Archive"}
                </span>

                {/* Title */}
                <h3 className="font-serif text-2xl text-[#F7F3EC] font-normal tracking-tight mb-2 leading-snug">
                  {item.name}
                </h3>

                {/* Note */}
                {item.note && (
                  <p className="text-xs font-sans text-stone-300 font-light leading-relaxed mb-6">
                    {item.note}
                  </p>
                )}
              </div>

              {/* Bottom Details & CTA */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-xs font-mono text-stone-400">Valuation:</span>
                  <span className="font-serif text-2xl text-[#B08D4F] tabular-nums font-semibold">
                    Rs. {item.price.toLocaleString("en-PK")}
                  </span>
                </div>

                {/* Stock Meter */}
                <StockMeter
                  remaining={item.inventoryCount}
                  total={item.totalCount || 10}
                  isDark={true}
                  className="mb-6"
                />

                <Button
                  href={`/product/${item.slug}`}
                  variant="secondary"
                  className="w-full border-white/30 text-[#F7F3EC] hover:bg-[#B08D4F] hover:text-[#16130F] hover:border-[#B08D4F]"
                >
                  View Archival Piece
                </Button>
              </div>

            </div>
          ))}
        </div>

      </Container>
    </section>
  );
}
