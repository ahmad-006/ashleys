import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import ShopGrid from "@/components/products/ShopGrid";
import { auth } from "@/auth";
import { unstable_cache } from 'next/cache';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const category = await prisma.category.findUnique({
    where: { slug: resolvedParams.slug }
  });
  
  if (!category) return { title: "Not Found" };
  
  return {
    title: `${category.name} | Ashley's`,
    description: `Explore the ${category.name} collection at Ashley's.`
  };
}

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

export default async function CollectionPage({ params, searchParams }) {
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
    <main className="min-h-screen bg-[#FDFBF7]">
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
    </main>
  );
}
