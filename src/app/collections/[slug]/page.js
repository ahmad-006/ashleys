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
    <div className="w-full max-w-[1400px] mx-auto px-4 py-12 animate-pulse flex gap-8">
      {/* Sidebar Skeleton */}
      <div className="hidden lg:flex flex-col w-64 gap-6">
        <div className="h-6 w-32 bg-gray-200/60 rounded"></div>
        <div className="h-40 bg-gray-200/40 rounded-sm"></div>
        <div className="h-40 bg-gray-200/40 rounded-sm"></div>
      </div>
      
      {/* Grid Skeleton */}
      <div className="flex-1 flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <div className="h-10 w-64 bg-gray-200/60 rounded"></div>
          <div className="h-4 w-40 bg-gray-200/40 rounded"></div>
        </div>
        <div className="flex justify-end items-center">
          <div className="h-10 w-32 bg-gray-200/40 rounded-sm"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="aspect-[3/4] bg-gray-200/50 rounded-sm"></div>
              <div className="h-5 bg-gray-200/60 w-3/4 rounded mt-2"></div>
              <div className="h-4 bg-gray-200/40 w-1/3 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CollectionPage({ params, searchParams }) {
  return (
    <main className="min-h-screen bg-[#FDFBF7]">
      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionFetcher params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
