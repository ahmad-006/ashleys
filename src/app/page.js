import { prisma } from '@/lib/db';
import HeroSlider from '@/components/layout/HeroSlider';
import ProductCarousel from '@/components/products/ProductCarousel';
import ProductGrid from '@/components/products/ProductGrid';
import CategoryGrid from '@/components/categories/CategoryGrid';
import AboutBrand from '@/components/brand/AboutBrand';

export const dynamic = 'force-dynamic'; // Ensures no caching during active development

const formatProducts = (products) => products.map(p => {
  const totalReviews = p.reviews?.length || 0;
  const averageRating = totalReviews > 0 
    ? (p.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : 0;

  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: `Rs. ${p.price.toLocaleString()}`,
    rawPrice: p.price,
    slug: p.slug,
    imageUrl: p.imageUrl,
    averageRating,
    totalReviews,
    variants: p.variants ? p.variants.map(v => ({
      id: v.id,
      sku: v.sku,
      color: v.color,
      size: v.size,
      material: v.material,
      price: v.price ? `Rs. ${v.price.toLocaleString()}` : null,
      rawPrice: v.price,
      imageUrl: v.imageUrl,
      inventoryCount: v.inventoryCount
    })) : [],
  };
});

export default async function Home() {
  const totalProductsCount = await prisma.product.count();
  const categories = await prisma.category.findMany({ 
    take: 8,
    orderBy: { name: 'asc' }
  });

  // -------------------------------------------
  // BRANCH 1: SMALL CATALOGUE (< 12 Products)
  // -------------------------------------------
  if (totalProductsCount < 12) {
    const allProductsRaw = await prisma.product.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { variants: true, reviews: true }
    });
    const allProducts = formatProducts(allProductsRaw);

    return (
      <div className="w-full flex flex-col">
        <HeroSlider />
        
        {allProducts.length > 0 && (
          <ProductGrid title="The Initial Curation" products={allProducts} subtitle="Handpicked Selection" />
        )}
        
        {categories.length >= 4 && (
          <CategoryGrid title="Shop by Collection" categories={categories} />
        )}
        
        <AboutBrand />
      </div>
    );
  }

  // -------------------------------------------
  // BRANCH 2: MASSIVE CATALOGUE (>= 12 Products)
  // -------------------------------------------
  
  // Fetch products for different sections
  const newArrivalsRaw = await prisma.product.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
    include: { variants: true, reviews: true }
  });
  const featuredRaw = await prisma.product.findMany({
    take: 8,
    where: { isFeatured: true },
    include: { variants: true, reviews: true }
  });
  const topSellingRaw = await prisma.product.findMany({
    take: 8,
    orderBy: { createdAt: 'asc' }, // Simulating top selling
    include: { variants: true, reviews: true }
  });

  // Fetch specific collections and their products for the dynamic category rows
  const collectionRows = await prisma.category.findMany({
    take: 3,
    include: {
      products: {
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { variants: true, reviews: true }
      }
    }
  });

  const newArrivals = formatProducts(newArrivalsRaw);
  const featured = formatProducts(featuredRaw);
  const topSelling = formatProducts(topSellingRaw);

  return (
    <div className="w-full flex flex-col">
      <HeroSlider />
      
      {/* 1. Featured */}
      {featured.length > 0 && (
        <ProductCarousel title="Featured Items" products={featured} theme="light" viewMoreLink="/collections/featured" />
      )}

      {/* 2. Top Selling */}
      {topSelling.length > 0 && (
        <ProductCarousel title="Top Selling" products={topSelling} theme="mist" viewMoreLink="/collections/best-sellers" />
      )}

      {/* 3. New Arrivals */}
      {newArrivals.length > 0 && (
        <ProductCarousel title="New Arrivals" products={newArrivals} theme="light" viewMoreLink="/collections/new-arrivals" />
      )}

      {/* 4. 2x4 Categories Grid */}
      {categories.length > 0 && (
        <CategoryGrid title="Shop by Collection" categories={categories} />
      )}

      {/* 5. First 2-3 Collections Products Rows */}
      {collectionRows.map((cat, index) => {
        if (cat.products.length === 0) return null;
        // Alternate themes slightly for visual breaking
        const theme = index % 2 === 0 ? "light" : "mist";
        return (
          <ProductCarousel 
            key={cat.id} 
            title={`More in ${cat.name}`} 
            products={formatProducts(cat.products)} 
            theme={theme} 
            viewMoreLink={`/collections/${cat.slug}`} 
          />
        );
      })}
      
      <AboutBrand />
    </div>
  );
}
