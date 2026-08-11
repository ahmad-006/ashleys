import { prisma } from '@/lib/db';
import PromoBanner from '@/components/layout/PromoBanner';
import ProductCarousel from '@/components/products/ProductCarousel';
import ProductGrid from '@/components/products/ProductGrid';
import CategoryGrid from '@/components/categories/CategoryGrid';
import AboutBrand from '@/components/brand/AboutBrand';

export const dynamic = 'force-dynamic'; // Ensures no caching during active development

const formatProducts = (products) => products.map(p => ({
  id: p.id,
  name: p.name,
  description: p.description,
  price: `Rs. ${p.price.toLocaleString()}`,
  slug: p.slug,
  imageUrl: p.imageUrl,
}));

export default async function Home() {
  const totalProductsCount = await prisma.product.count();
  const categories = await prisma.category.findMany({ 
    take: 8,
    orderBy: { name: 'asc' }
  });

  // -------------------------------------------
  // BRANCH 1: SMALL CATALOGUE (< 10 Products)
  // -------------------------------------------
  if (totalProductsCount < 10) {
    const allProductsRaw = await prisma.product.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });
    const allProducts = formatProducts(allProductsRaw);

    return (
      <div className="w-full flex flex-col">
        <PromoBanner />
        
        {allProducts.length > 0 && (
          <ProductGrid title="All Products" products={allProducts} />
        )}
        
        {categories.length >= 4 && (
          <CategoryGrid title="Shop by Collection" categories={categories} />
        )}
        
        <AboutBrand />
      </div>
    );
  }

  // -------------------------------------------
  // BRANCH 2: MASSIVE CATALOGUE (>= 10 Products)
  // -------------------------------------------
  
  // Fetch products for different sections
  const newArrivalsRaw = await prisma.product.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
  });
  const featuredRaw = await prisma.product.findMany({
    take: 8,
    where: { isFeatured: true },
  });
  const topSellingRaw = await prisma.product.findMany({
    take: 8,
    orderBy: { createdAt: 'asc' }, // Simulating top selling
  });

  const newArrivals = formatProducts(newArrivalsRaw);
  const featured = formatProducts(featuredRaw);
  const topSelling = formatProducts(topSellingRaw);

  return (
    <div className="w-full flex flex-col">
      <PromoBanner />
      
      {newArrivals.length > 0 && (
        <ProductCarousel title="New Arrivals" products={newArrivals} theme="light" viewMoreLink="/collections/new-arrivals" />
      )}

      {featured.length > 0 && (
        <ProductCarousel title="Featured Items" products={featured} theme="light" viewMoreLink="/collections/featured" />
      )}

      {categories.length >= 4 && (
        <CategoryGrid title="Shop by Collection" categories={categories} />
      )}

      {topSelling.length > 0 && (
        <ProductCarousel title="Top Selling" products={topSelling} theme="mist" viewMoreLink="/collections/best-sellers" />
      )}
      
      <AboutBrand />
    </div>
  );
}
