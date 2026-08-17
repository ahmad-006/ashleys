import { prisma } from '@/lib/db';
import { cacheLife, cacheTag } from 'next/cache';

export async function getLayoutData() {
  "use cache";
  cacheLife('hours');
  cacheTag('categories', 'products', 'layout');

  const [categories, totalProductsCount, featuredProducts] = await Promise.all([
    prisma.category.findMany({ 
      take: 8,
      orderBy: { name: 'asc' }
    }),
    prisma.product.count(),
    prisma.product.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
      where: { inventoryCount: { gt: 0 } }
    })
  ]);
  return { categories, totalProductsCount, featuredProducts };
}
