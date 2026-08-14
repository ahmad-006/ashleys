import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import ProductClient from '@/components/products/ProductClient';
import { auth } from '@/auth';
import { connection } from 'next/server';

import { cacheLife, cacheTag } from 'next/cache';

async function getProductData(slug) {
  "use cache";
  cacheLife('hours');
  cacheTag(`product-${slug}`);
  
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

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductData(slug);

  if (!product) {
    notFound();
  }

  // Determine wishlist and review status dynamically without busting the product data cache
  await connection(); // Opt into dynamic rendering to prevent prerender crash in Next.js 15
  const session = await auth();
  let isWishlisted = false;
  let existingReview = null;
  
  if (session?.user?.id) {
    const [wishlistItem, review] = await Promise.all([
      prisma.wishlistItem.findFirst({
        where: {
          productId: product.id,
          wishlist: { userId: session.user.id }
        }
      }),
      prisma.review.findFirst({
        where: {
          productId: product.id,
          userId: session.user.id
        }
      })
    ]);
    isWishlisted = !!wishlistItem;
    existingReview = review;
  }

  return (
    <main className="w-full min-h-screen bg-[#FDFBF7] pt-16 lg:pt-20 pb-16">
      <ProductClient product={{ ...product, isWishlisted, existingReview }} />
    </main>
  );
}
