import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ShopGrid from "@/components/products/ShopGrid";
import { auth } from "@/auth";
import Container from "@/components/ui/Container";
import { CatalogueCardSkeleton } from "@/components/products/CatalogueCard";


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

/**
 * CollectionSkeleton (Spec PL-12: 1:1 Parity Skeleton)
 * Matches sidebar + 3-col grid layout precisely to prevent CLS.
 */
function CollectionSkeleton() {
  return (
    <div className="w-full bg-[#F7F3EC] min-h-screen">
      <Container className="py-8 sm:py-12 animate-pulse">
        {/* Header Skeleton */}
        <div className="mb-6 sm:mb-8 pb-4 border-b border-[#DDD5C5]">
          <div className="h-3 w-44 bg-[#E6DFD0] mb-4" />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="h-3 w-32 bg-[#E6DFD0]" />
              <div className="h-10 w-64 sm:w-80 bg-[#E6DFD0]" />
            </div>
            <div className="h-8 w-36 bg-[#E6DFD0]" />
          </div>
        </div>

        {/* Sidebar + Grid Skeleton Layout */}
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          {/* Sidebar Skeleton */}
          <div className="hidden md:flex flex-col w-64 lg:w-72 gap-6 flex-shrink-0">
            <div className="h-12 bg-[#E6DFD0]/60 border border-[#DDD5C5]" />
            <div className="h-28 bg-[#E6DFD0]/40 border border-[#DDD5C5]" />
            <div className="h-28 bg-[#E6DFD0]/40 border border-[#DDD5C5]" />
          </div>

          {/* Grid Skeleton (3 columns matching CatalogueCard) */}
          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <CatalogueCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}

export default function CollectionPage({ params, searchParams }) {
  return (
    <div className="min-h-screen bg-[#F7F3EC]">
      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionFetcher params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
