import { prisma } from "@/lib/db";
import ShopGrid from "@/components/products/ShopGrid";
import { auth } from "@/auth";

export const metadata = {
  title: "Shop All | Ashley's",
  description: "Explore the entire master catalog of Ashley's exclusive products.",
};

import { unstable_cache } from 'next/cache';

const getFiltersData = unstable_cache(
  async () => {
    const [categories, uniqueBrandsRaw] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
      prisma.product.findMany({
        select: { brand: true },
        distinct: ['brand'],
        where: { brand: { not: null } }
      })
    ]);
    
    const brands = uniqueBrandsRaw.map(b => b.brand).filter(Boolean).sort();
    return { categories, brands };
  },
  ['filters-data'],
  { revalidate: 3600, tags: ['categories', 'brands'] }
);

// We won't use unstable_cache for getCatalogData because it has dynamic Where clauses
// which are hard to stringify cleanly in cache keys without complex manual hashing.
// Since this is a product grid, real-time querying is fine.
async function getCatalogData(where, orderBy, skip, limit) {
  const [totalProductsCount, productsRaw] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        variants: true,
        reviews: { select: { rating: true } }
      }
    })
  ]);
  
  return { totalProductsCount, productsRaw };
}

export default async function AllProductsPage({ searchParams }) {
  const session = await auth();
  const params = await searchParams;
  
  const category = params?.category || 'all';
  const sort = params?.sort || 'newest';
  const page = parseInt(params?.page || '1');
  
  const minPrice = params?.min ? parseInt(params.min) : null;
  const maxPrice = params?.max ? parseInt(params.max) : null;
  const inStock = params?.inStock === 'true';
  const brand = params?.brand || 'all';
  
  const limit = 12; // Products per page
  const skip = (page - 1) * limit;

  // Build Prisma Where clause
  const where = {};
  if (category && category !== 'all') {
    where.category = { slug: category };
  }
  if (brand && brand !== 'all') {
    where.brand = brand;
  }
  if (inStock) {
    where.inventoryCount = { gt: 0 };
  }
  if (minPrice !== null || maxPrice !== null) {
    where.price = {};
    if (minPrice !== null) where.price.gte = minPrice;
    if (maxPrice !== null) where.price.lte = maxPrice;
  }

  // Build Prisma OrderBy clause
  let orderBy = {};
  switch (sort) {
    case 'price-asc':
      orderBy = { price: 'asc' };
      break;
    case 'price-desc':
      orderBy = { price: 'desc' };
      break;
    case 'name-asc':
      orderBy = { name: 'asc' };
      break;
    case 'newest':
    default:
      orderBy = { createdAt: 'desc' };
      break;
  }

  // Fetch cached data
  const [{ categories, brands }, { totalProductsCount, productsRaw }] = await Promise.all([
    getFiltersData(),
    getCatalogData(where, orderBy, skip, limit)
  ]);

  const totalPages = Math.ceil(totalProductsCount / limit);

  // Get User's wishlist to map isWishlisted flag
  let wishlistedProductIds = new Set();
  if (session?.user?.id) {
    const wishlist = await prisma.wishlist.findUnique({
      where: { userId: session.user.id },
      include: { items: true },
    });
    if (wishlist) {
      wishlistedProductIds = new Set(wishlist.items.map(i => i.productId));
    }
  }

  const products = productsRaw.map(p => {
    const totalReviews = p.reviews?.length || 0;
    const averageRating = totalReviews > 0
      ? (p.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
      : 0;

    return {
      ...p,
      isWishlisted: wishlistedProductIds.has(p.id),
      totalReviews,
      averageRating
    };
  });

  return (
    <main className="min-h-screen bg-[#FDFBF7]">
      <ShopGrid 
        products={products} 
        categories={categories} 
        brands={brands}
        totalPages={totalPages} 
        currentPage={page} 
      />
    </main>
  );
}
