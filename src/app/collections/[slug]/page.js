import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ShopGrid from "@/components/products/ShopGrid";
import { auth } from "@/auth";


export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const category = await prisma.category.findUnique({
    where: { slug: resolvedParams.slug }
  });
  
  if (!category) return { title: "Not Found" };
  
  return {
    title: `${category.name} | Ashley's`,
    description: `Explore the ${category.name} collection at Ashley's.`,
    openGraph: {
      title: `${category.name} | Ashley's`,
      description: `Explore the ${category.name} collection at Ashley's.`,
      url: `/collections/${category.slug}`,
      images: [
        {
          url: category.imageUrl || '/og-image.jpg',
          width: 1200,
          height: 630,
          alt: category.name,
        }
      ],
      type: 'website',
    }
  };
}

import { getFiltersData, getCatalogData } from '@/lib/data/catalog';

async function CollectionFetcher({ params, searchParams }) {
  const session = await auth();
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const categoryData = await prisma.category.findUnique({
    where: { slug: resolvedParams.slug }
  });

  if (!categoryData) {
    notFound();
  }

  // Force category to be the slug, ignore URL param
  const category = categoryData.slug;
  const sort = resolvedSearchParams?.sort || 'newest';
  const page = parseInt(resolvedSearchParams?.page || '1');
  
  const minPrice = resolvedSearchParams?.min ? parseInt(resolvedSearchParams.min) : null;
  const maxPrice = resolvedSearchParams?.max ? parseInt(resolvedSearchParams.max) : null;
  const inStock = resolvedSearchParams?.inStock === 'true';
  const brand = resolvedSearchParams?.brand || 'all';
  
  const limit = 12; // Products per page
  const skip = (page - 1) * limit;

  // Build Prisma Where clause
  const where = {
    category: { slug: category }
  };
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
      basePath={`/collections/${categoryData.slug}`}
      title={categoryData.name}
      subtitle="Curated Collection"
      hideCategoryFilter={true}
    />
  );
}

function CollectionSkeleton() {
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

export default function CollectionPage({ params, searchParams }) {
  return (
    <main className="min-h-screen bg-[#F7F3EC]">
      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionFetcher params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
