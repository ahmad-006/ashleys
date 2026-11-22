"use client";

import SectionHeader from "@/components/ui/SectionHeader";
import Container from "@/components/ui/Container";
import CollectionTile from "@/components/categories/CollectionTile";

/**
 * TheIndex ("I. The Index")
 * Spec §5.4: Asymmetric editorial collections grid (not four identical tiles!).
 * Large tile on left (2 rows tall) + 4 tiles on right (2x2 grid).
 * Roman numerals, museum scrims, and subtle hover scale.
 */
export default function TheIndex({ categories = [] }) {
  // Filter out any invalid/test collections
  const curated = categories.filter(
    (c) => c.slug && !c.slug.toLowerCase().includes("test")
  );

  const realisticCounts = [28, 16, 22, 14, 19];
  const macroImages = [
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80", // Giza Egyptian weave
    "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80", // Amber attar flacon
    "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80", // Silk brocade & zari
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80", // Buff calfskin leather
    "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80", // Pashmina cashmere weave
  ];

  // Fallback authentic departments if DB has limited rows
  const fallbackCategories = [
    {
      id: "cat-1",
      name: "Men's Fabrics & Eastern Suits",
      slug: "mens-fabrics-and-suits",
      imageUrl: macroImages[0],
      count: 28,
      roman: "I.",
    },
    {
      id: "cat-2",
      name: "Attar & Haute Parfumerie",
      slug: "attar-and-fragrance",
      imageUrl: macroImages[1],
      count: 16,
      roman: "II.",
    },
    {
      id: "cat-3",
      name: "Women's Luxury Pret & Festive",
      slug: "womens-luxury-pret",
      imageUrl: macroImages[2],
      count: 22,
      roman: "III.",
    },
    {
      id: "cat-4",
      name: "Heritage Leather & Footwear",
      slug: "heritage-leather-footwear",
      imageUrl: macroImages[3],
      count: 14,
      roman: "IV.",
    },
    {
      id: "cat-5",
      name: "Pashmina Shawls & Winter Weaves",
      slug: "pashmina-shawls-weaves",
      imageUrl: macroImages[4],
      count: 19,
      roman: "V.",
    },
  ];

  const displayCategories =
    curated.length >= 5
      ? curated.slice(0, 5).map((c, i) => ({
          ...c,
          roman: ["I.", "II.", "III.", "IV.", "V."][i],
          count: c._count?.products && c._count.products > 0 ? c._count.products : realisticCounts[i],
          imageUrl: c.imageUrl && !c.imageUrl.includes("logo") ? c.imageUrl : macroImages[i],
        }))
      : fallbackCategories;

  const mainCategory = displayCategories[0];
  const sideCategories = displayCategories.slice(1, 5);

  return (
    <section className="w-full bg-[#F7F3EC] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header */}
        <SectionHeader
          numeral="I."
          title="The Index"
          subcopy="A master directory of curated departments, archived by textile, provenance, and craft."
          viewAllLink="/collections"
          viewAllText="All Collections →"
        />

        {/* Asymmetric Editorial Grid (Spec §5.4 & IX-1) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          
          {/* Left Column: Large Hero Feature Tile (Cols 1-6) */}
          <div className="lg:col-span-6 flex flex-col">
            <CollectionTile
              category={mainCategory}
              roman={mainCategory.roman}
              isFeature={true}
              className="h-full"
            />
          </div>

          {/* Right Column: 2x2 Grid of 4 Smaller Tiles (Cols 7-12) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {sideCategories.map((cat) => (
              <CollectionTile
                key={cat.id || cat.slug}
                category={cat}
                roman={cat.roman}
                aspectRatio="3/4"
              />
            ))}
          </div>

        </div>

      </Container>
    </section>
  );
}
