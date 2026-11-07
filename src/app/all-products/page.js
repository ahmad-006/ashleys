import { Suspense } from "react";
import { prisma } from "@/lib/db";
import ShopGrid from "@/components/products/ShopGrid";
import { auth } from "@/auth";

export const metadata = {
  title: "Shop All | Ashley's",
  description: "Explore the entire master catalog of Ashley's exclusive products.",
};

import { getFiltersData, getCatalogData } from '@/lib/data/catalog';

async function ProductsFetcher({ searchParams }) {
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
    <ShopGrid 
      products={products} 
      categories={categories} 
      brands={brands}
      totalPages={totalPages} 
      currentPage={page} 
    />
  );
}

function ProductsSkeleton() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 py-12 animate-pulse flex flex-col md:flex-row gap-8 lg:gap-14">
      {/* Sidebar Skeleton */}
      <div className="hidden md:flex flex-col w-64 lg:w-72 gap-6">
        <div className="h-4 w-28 bg-[#E6DFD0]" />
        <div className="h-32 bg-[#E6DFD0]/50" />
        <div className="h-32 bg-[#E6DFD0]/50" />
      </div>
      
      {/* Grid Skeleton */}
      <div className="flex-1 flex flex-col gap-8">
        <div className="flex justify-between items-baseline border-b border-[#DDD5C5] pb-4">
          <div className="h-8 w-48 bg-[#E6DFD0]" />
          <div className="h-4 w-24 bg-[#E6DFD0]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col bg-[#F7F3EC]">
              <div className="aspect-[4/5] w-full bg-[#E6DFD0] border border-[#DDD5C5]" />
              <div className="pt-3 pb-4 space-y-2">
                <div className="h-3 w-16 bg-[#E6DFD0]" />
                <div className="h-4 w-3/4 bg-[#E6DFD0]" />
                <div className="h-4 w-1/3 bg-[#E6DFD0]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AllProductsPage({ searchParams }) {
  return (
    <main className="min-h-screen bg-[#F7F3EC]">
      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsFetcher searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
