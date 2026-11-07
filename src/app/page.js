import CatalogueHero from "@/components/layout/CatalogueHero";
import AssuranceStrip from "@/components/layout/AssuranceStrip";
import TheIndex from "@/components/categories/TheIndex";
import NowShowingRail from "@/components/products/NowShowingRail";
import FindOfTheWeek from "@/components/products/FindOfTheWeek";
import TheVault from "@/components/products/TheVault";
import ShopByBudget from "@/components/categories/ShopByBudget";
import NewArrivalsTabbed from "@/components/products/NewArrivalsTabbed";
import AshleysStandard from "@/components/brand/AshleysStandard";
import VoicesReviews from "@/components/brand/VoicesReviews";
import OurStory from "@/components/brand/OurStory";
import DropListNewsletter from "@/components/layout/DropListNewsletter";
import { getHomepageData } from "@/lib/data/homepage";
import { formatProducts } from "@/lib/utils/formatters";

/**
 * Ashley's Homepage — "The Catalogue"
 * 15 deliberate sections strictly following master redesign spec.
 */
export default async function Home() {
  const { sections, categories } = await getHomepageData();

  // Extract featured products from DB sections if available
  const featuredSection = sections?.find((s) => s.type === "FEATURED");
  const products = featuredSection?.products ? formatProducts(featuredSection.products) : [];

  return (
    <div className="w-full flex flex-col bg-[#F7F3EC]">
      {/* 2. Hero — "The Current Drop" */}
      <CatalogueHero
        eyebrow="The Autumn Drop · Drop No. 07"
        headline="Quality worth"
        italicWord="finding."
        subcopy="A curated auction-house selection of limited Egyptian cottons, pure cashmere pashminas, and aged Taif attars. Strictly first come, first served."
        plateCaption="Pure Egyptian Giza Cotton & Taif Rose Attar"
        dropEndsAt="2026-11-20T23:59:59Z"
        totalPieces={120}
        remainingPieces={38}
      />

      {/* 3. Assurance Strip */}
      <AssuranceStrip />

      {/* 4. I. The Index (Asymmetric Collections Grid) */}
      <TheIndex categories={categories} />

      {/* 5. II. Now Showing (Catalogue Cards Scroll-Snap Rail) */}
      <NowShowingRail products={products} />

      {/* 6. III. The Find of the Week (Interactive Spotlight) */}
      <FindOfTheWeek />

      {/* 7. IV. The Vault (Dark Green Archival Section) */}
      <TheVault />

      {/* 8. V. Shop by Budget */}
      <ShopByBudget />

      {/* 9. VI. Fresh Inventory (Tabbed Category Grid) */}
      <NewArrivalsTabbed products={products} />

      {/* 10. VII. The Ashley's Standard (3 Pillars + Proof Counters) */}
      <AshleysStandard />

      {/* 11. VIII. Voices & Provenance (Reviews + Distribution) */}
      <VoicesReviews />

      {/* 12. IX. Our Story (Atelier Narrative + Pull Quote) */}
      <OurStory />

      {/* 13. The Drop List (Archival Newsletter Signup) */}
      <DropListNewsletter />
    </div>
  );
}
