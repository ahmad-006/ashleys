import CatalogueHero from "@/components/layout/CatalogueHero";
import AssuranceStrip from "@/components/layout/AssuranceStrip";
import MaterialsMarquee from "@/components/brand/MaterialsMarquee";
import ChapterRail from "@/components/layout/ChapterRail";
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
 * Complete archival redesign with Chapters I through IX, Chapter Rail, and Materials Marquee.
 */
export default async function Home() {
  const { sections, categories } = await getHomepageData();

  // Extract featured products from DB sections if available
  const featuredSection = sections?.find((s) => s.type === "FEATURED");
  const products = featuredSection?.products ? formatProducts(featuredSection.products) : [];

  return (
    <div className="w-full flex flex-col bg-[#F7F3EC] relative">
      {/* Desktop Archival Chapter Rail */}
      <ChapterRail />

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

      {/* Materials Provenance Marquee Ticker */}
      <MaterialsMarquee />

      {/* 4. Chapter I: The Index (Asymmetric Collections Grid) */}
      <div id="chapter-i" className="scroll-mt-16">
        <TheIndex categories={categories} />
      </div>

      {/* 5. Chapter II: Now Showing (Catalogue Cards Scroll-Snap Rail) */}
      <div id="chapter-ii" className="scroll-mt-16">
        <NowShowingRail products={products} />
      </div>

      {/* 6. Chapter III: The Find of the Week (Interactive Spotlight) */}
      <div id="chapter-iii" className="scroll-mt-16">
        <FindOfTheWeek />
      </div>

      {/* 7. Chapter IV: The Vault (Dark Green Archival Section) */}
      <div id="chapter-iv" className="scroll-mt-16">
        <TheVault />
      </div>

      {/* 8. Chapter V: Shop by Budget */}
      <div id="chapter-v" className="scroll-mt-16">
        <ShopByBudget />
      </div>

      {/* 9. Chapter VI: Fresh Inventory (Tabbed Category Grid) */}
      <div id="chapter-vi" className="scroll-mt-16">
        <NewArrivalsTabbed products={products} />
      </div>

      {/* 10. Chapter VII: The Ashley's Standard (3 Pillars + Proof Counters) */}
      <div id="chapter-vii" className="scroll-mt-16">
        <AshleysStandard />
      </div>

      {/* 11. Chapter VIII: Voices & Provenance (Reviews + Distribution) */}
      <div id="chapter-viii" className="scroll-mt-16">
        <VoicesReviews />
      </div>

      {/* 12. Chapter IX: Our Story (Atelier Narrative + Provenance Map) */}
      <div id="chapter-ix" className="scroll-mt-16">
        <OurStory />
      </div>

      {/* 13. The Drop List (Archival Newsletter Signup) */}
      <DropListNewsletter />
    </div>
  );
}
