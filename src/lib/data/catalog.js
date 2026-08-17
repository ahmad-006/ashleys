import { prisma } from '@/lib/db';
import { cacheLife, cacheTag } from 'next/cache';

export async function getFiltersData() {
  "use cache";
  cacheLife('days');
  cacheTag('categories', 'brands');
  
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
}

export async function getCatalogData(where, orderBy, skip, limit) {
  "use cache";
  cacheLife('hours');
  cacheTag('catalog', 'products');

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

export async function getTrendingSearches() {
  "use cache";
  cacheLife('hours');
  cacheTag('products', 'catalog');
  
  const trending = await prisma.product.findMany({
    take: 4,
    orderBy: { isFeatured: 'desc' },
    select: { name: true }
  });
  
  return trending.map(p => p.name);
}
