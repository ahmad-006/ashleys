"use client";

import { useState } from "react";
import SectionHeader from "@/components/ui/SectionHeader";
import CatalogueCard from "@/components/products/CatalogueCard";
import Button from "@/components/ui/Button";

/**
 * NewArrivalsTabbed ("VI. New Arrivals")
 * Spec §5.9:
 * - Background: --paper-2 (#EFE9DE).
 * - ARIA tablist for category filtering with instant transition.
 * - 4x2 grid of CatalogueCards.
 * - Secondary button "Shop All New Arrivals" centered.
 */
export default function NewArrivalsTabbed({ products = [] }) {
  const [activeTab, setActiveTab] = useState("all");

  const tabs = [
    { id: "all", label: "All Pieces" },
    { id: "mens", label: "Men's Fabrics" },
    { id: "womens", label: "Women's Pret" },
    { id: "perfume", label: "Haute Parfumerie" },
    { id: "leather", label: "Heritage Leather" },
    { id: "shawls", label: "Pashmina & Shawls" },
  ];

  // Fallback 8 authentic products
  const defaultInventory = [
    {
      id: "na-01",
      lotNumber: 11,
      name: "Pure Karandi Handspun Unstitched Suit",
      category: "mens",
      brand: "Swat Weavers",
      slug: "pure-karandi-handspun-suit",
      price: 16500,
      compareAtPrice: 22000,
      inventoryCount: 7,
      imageUrl: "/logo.png",
    },
    {
      id: "na-02",
      lotNumber: 12,
      name: "Raw Silk Chikankari Hand-Embroidered Kurta",
      category: "womens",
      brand: "Lahore Atelier",
      slug: "raw-silk-chikankari-kurta",
      price: 24500,
      compareAtPrice: null,
      inventoryCount: 4,
      isFeatured: true,
      imageUrl: "/logo.png",
    },
    {
      id: "na-03",
      lotNumber: 13,
      name: "Nishan-e-Khaas Extrait de Parfum (50ml)",
      category: "perfume",
      brand: "Ashley's Parfumerie",
      slug: "nishan-e-khaas-extrait-de-parfum",
      price: 19500,
      compareAtPrice: 25000,
      inventoryCount: 5,
      imageUrl: "/logo.png",
    },
    {
      id: "na-04",
      lotNumber: 14,
      name: "Kaptaan Double-Sole Chappal (Black Buff)",
      category: "leather",
      brand: "Peshawar Guild",
      slug: "kaptaan-double-sole-chappal",
      price: 11500,
      compareAtPrice: null,
      inventoryCount: 9,
      imageUrl: "/logo.png",
    },
    {
      id: "na-05",
      lotNumber: 15,
      name: "Hand-Woven Swati Doshalla (Pure Lambswool)",
      category: "shawls",
      brand: "Heritage Weaves",
      slug: "swati-pure-lambswool-doshalla",
      price: 22000,
      compareAtPrice: 28000,
      inventoryCount: 3,
      imageUrl: "/logo.png",
    },
    {
      id: "na-06",
      lotNumber: 16,
      name: "Royal Boski 8-Pound Silk Suiting",
      category: "mens",
      brand: "Imperial Silks",
      slug: "royal-boski-8-pound-silk",
      price: 26000,
      compareAtPrice: 32000,
      inventoryCount: 2,
      imageUrl: "/logo.png",
    },
    {
      id: "na-07",
      lotNumber: 17,
      name: "Zari Tilla Hand-Embroidered Khussa",
      category: "leather",
      brand: "Old Lahore Crafts",
      slug: "zari-tilla-hand-embroidered-khussa",
      price: 8500,
      compareAtPrice: 11000,
      inventoryCount: 12,
      imageUrl: "/logo.png",
    },
    {
      id: "na-08",
      lotNumber: 18,
      name: "Cambodian Oudh & Taif Rose Attar Flacon",
      category: "perfume",
      brand: "Ashley's Parfumerie",
      slug: "cambodian-oudh-taif-rose-flacon",
      price: 32000,
      compareAtPrice: 40000,
      inventoryCount: 2,
      imageUrl: "/logo.png",
    },
  ];

  const inventory = products && products.length >= 8 ? products : defaultInventory;

  const filteredItems =
    activeTab === "all"
      ? inventory.slice(0, 8)
      : inventory.filter((item) => item.category === activeTab || activeTab === "all").slice(0, 8);

  return (
    <section className="w-full bg-[#EFE9DE] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        
        {/* Section Header */}
        <SectionHeader
          numeral="VI."
          title="Fresh Inventory"
          subcopy="New numbered lots catalogued into our archival collections over the past 30 days."
          viewAllLink="/all-products"
          viewAllText="Explore All →"
        />

        {/* Tab Navigation (Spec §5.9: ARIA role=tablist) */}
        <div
          role="tablist"
          aria-label="Filter by department"
          className="flex items-center gap-2 sm:gap-6 overflow-x-auto scrollbar-hide pb-4 mb-10 border-b border-[#DDD5C5]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2.5 text-xs sm:text-[13px] font-sans font-medium uppercase tracking-[0.14em] transition-all whitespace-nowrap cursor-pointer relative ${
                  isActive ? "text-[#16130F]" : "text-[#675F54] hover:text-[#16130F]"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 inset-x-0 h-[2px] bg-[#16130F]" />
                )}
              </button>
            );
          })}
        </div>

        {/* 4x2 Grid of CatalogueCards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8 mb-12">
          {filteredItems.map((item, idx) => (
            <CatalogueCard
              key={item.id || idx}
              product={item}
              lotNumber={item.lotNumber || idx + 10}
            />
          ))}
        </div>

        {/* Centered CTA */}
        <div className="flex justify-center pt-6">
          <Button href="/all-products" variant="secondary" size="lg">
            Shop All New Arrivals →
          </Button>
        </div>

      </div>
    </section>
  );
}
