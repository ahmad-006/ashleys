import HeroSlider from '@/components/layout/HeroSlider';
import ProductCarousel from '@/components/products/ProductCarousel';
import CategoryGrid from '@/components/categories/CategoryGrid';
import AboutBrand from '@/components/brand/AboutBrand';
import AshleysPromise from '@/components/brand/AshleysPromise';

import { getHomepageData } from '@/lib/data/homepage';
import { formatProducts } from '@/lib/utils/formatters';

export default async function Home() {
  const { hasSections, sections, categories } = await getHomepageData();

  // Find the index of the first CATEGORY_ROW to inject the CategoryGrid right above it
  const firstCategoryRowIndex = sections.findIndex(s => s.type === 'CATEGORY_ROW');
  const injectGridAtEnd = firstCategoryRowIndex === -1;

  return (
    <div className="w-full flex flex-col">
      {hasSections ? (
        sections.map((section, index) => {
          // If this is the first CATEGORY_ROW, inject the static CategoryGrid just before it
          const shouldRenderGridHere = index === firstCategoryRowIndex;

          let sectionComponent = null;

          if (section.type === 'HERO') {
            sectionComponent = <HeroSlider key={section.id} banners={section.banners} config={section.config} />;
          } else {
            // Alternating themes for Product rows
            const theme = index % 2 === 0 ? "light" : "mist";

            if (section.type === 'FEATURED' && section.products?.length > 0) {
              sectionComponent = <ProductCarousel key={section.id} title={section.title || "Featured Items"} products={formatProducts(section.products)} theme={theme} viewMoreLink="/collections/featured" />;
            } else if (section.type === 'TOP_SELLING' && section.products?.length > 0) {
              sectionComponent = <ProductCarousel key={section.id} title={section.title || "Top Selling"} products={formatProducts(section.products)} theme={theme} viewMoreLink="/collections/best-sellers" />;
            } else if (section.type === 'NEW_ARRIVALS' && section.products?.length > 0) {
              sectionComponent = <ProductCarousel key={section.id} title={section.title || "New Arrivals"} products={formatProducts(section.products)} theme={theme} viewMoreLink="/collections/new-arrivals" />;
            } else if (section.type === 'CATEGORY_ROW' && section.products?.length > 0 && section.category) {
              sectionComponent = <ProductCarousel key={section.id} title={section.title || `More in ${section.category.name}`} products={formatProducts(section.products)} theme={theme} viewMoreLink={`/collections/${section.category.slug}`} />;
            }
          }

          return (
            <div key={`wrapper-${section.id}`} className="contents">
              {shouldRenderGridHere && categories.length > 0 && (
                <div className="mt-8">
                  <CategoryGrid title="Shop by Collection" categories={categories} />
                </div>
              )}
              {sectionComponent}
            </div>
          );
        })
      ) : (
        // Fallback for before they run the seed command (by visiting admin/storefront)
        <div className="min-h-[50vh] flex items-center justify-center">
          <p className="font-sans text-sm text-[#8A8784]">No homepage layout configured. Please visit the Admin Storefront to set up.</p>
        </div>
      )}

      {/* If there were no CATEGORY_ROWs at all, inject the CategoryGrid at the end of the sections */}
      {injectGridAtEnd && categories.length > 0 && (
        <div className="mt-8">
          <CategoryGrid title="Shop by Collection" categories={categories} />
        </div>
      )}

      <AshleysPromise />
      <AboutBrand />
    </div>
  );
}
