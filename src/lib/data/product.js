import { prisma } from '@/lib/db';
import { cacheLife, cacheTag } from 'next/cache';

export async function getProductData(slug) {
  "use cache";
  cacheLife('hours');
  cacheTag(`product-${slug}`, 'products');
  
  return await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      variants: true,
      reviews: {
        include: { user: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });
}
