import { prisma } from '@/lib/db';
import HeroSlider from '@/components/layout/HeroSlider';
import ProductCarousel from '@/components/products/ProductCarousel';
import ProductGrid from '@/components/products/ProductGrid';
import CategoryGrid from '@/components/categories/CategoryGrid';
import AboutBrand from '@/components/brand/AboutBrand';
import AshleysPromise from '@/components/brand/AshleysPromise';

import { unstable_cache } from 'next/cache';

const getHomepageData = unstable_cache(
  async () => {
    const totalProductsCount = await prisma.product.count();
    const categories = await prisma.category.findMany({ 
      take: 8,
      orderBy: { name: 'asc' }
    });

    if (totalProductsCount < 12) {
      const allProductsRaw = await prisma.product.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { variants: true, reviews: true }
      });
      return { type: 'small', totalProductsCount, categories, allProductsRaw };
    }
    
    const [newArrivalsRaw, featuredRaw, topSellingRaw, collectionRows] = await Promise.all([
      prisma.product.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { variants: true, reviews: true }
      }),
      prisma.product.findMany({
        take: 8,
        where: { isFeatured: true },
        include: { variants: true, reviews: true }
      }),
      prisma.product.findMany({
        take: 8,
        orderBy: { createdAt: 'asc' }, // Simulating top selling
        include: { variants: true, reviews: true }
      }),
      prisma.category.findMany({
        take: 3,
        include: {
          products: {
            take: 8,
            orderBy: { createdAt: 'desc' },
            include: { variants: true, reviews: true }
          }
        }
      })
    ]);

    return { type: 'massive', totalProductsCount, categories, newArrivalsRaw, featuredRaw, topSellingRaw, collectionRows };
  },
  ['homepage-data'],
  { revalidate: 3600, tags: ['homepage', 'products', 'categories'] }
);

const formatProducts = (products) => products.map(p => {
  const totalReviews = p.reviews?.length || 0;
  const averageRating = totalReviews > 0 
    ? (p.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : 0;

  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    rawPrice: p.price,
    compareAtPrice: p.compareAtPrice,
    slug: p.slug,
    imageUrl: p.imageUrl,
    images: p.images || [],
    inventoryCount: p.inventoryCount ?? 10,
    averageRating,
    totalReviews,
    variants: p.variants ? p.variants.map(v => ({
      id: v.id,
      sku: v.sku,
      option1Value: v.option1Value,
      option2Value: v.option2Value,
      option3Value: v.option3Value,
      price: v.price || null,
      rawPrice: v.price,
      compareAtPrice: v.compareAtPrice || null,
      imageUrl: v.imageUrl,
      inventoryCount: v.inventoryCount
    })) : [],
  };
});

export default async function Home() {
  const data = await getHomepageData();
  const { categories, totalProductsCount } = data;

  // -------------------------------------------
  // BRANCH 1: SMALL CATALOGUE (< 12 Products)
  // -------------------------------------------
  if (data.type === 'small') {
    const allProducts = formatProducts(data.allProductsRaw);

    return (
      <div className="w-full flex flex-col">
        <HeroSlider />
        
        {allProducts.length > 0 && (
          <ProductGrid title="The Initial Curation" products={allProducts} subtitle="Handpicked Selection" />
        )}
        
        {categories.length >= 4 && (
          <CategoryGrid title="Shop by Collection" categories={categories} />
        )}
        
        <AshleysPromise />
        <AboutBrand />
      </div>
    );
  }

  // -------------------------------------------
  // BRANCH 2: MASSIVE CATALOGUE (>= 12 Products)
  // -------------------------------------------
  
  const { newArrivalsRaw, featuredRaw, topSellingRaw, collectionRows } = data;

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
      
      <AshleysPromise />
      <AboutBrand />
    </div>
  );
}
