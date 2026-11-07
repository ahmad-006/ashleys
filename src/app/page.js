import CatalogueHero from "@/components/layout/CatalogueHero";
import AssuranceStrip from "@/components/layout/AssuranceStrip";
import TheIndex from "@/components/categories/TheIndex";
import { getHomepageData } from "@/lib/data/homepage";

export default async function Home() {
  const { categories } = await getHomepageData();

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
    </div>
  );
}
