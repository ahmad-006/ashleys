import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import ProductClient from '@/components/products/ProductClient';
import { auth } from '@/auth';
import { connection } from 'next/server';

import { getProductData } from '@/lib/data/product';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductData(slug);
  
  if (!product) return { title: "Not Found" };
  
  return {
    title: `${product.name} | Ashley's`,
    description: product.description,
  };
}

import { Suspense } from 'react';

async function PersonalizedProductLoader({ product }) {
  await connection(); // Opt into dynamic rendering safely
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

  return <ProductClient product={{ ...product, isWishlisted, existingReview }} />;
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductData(slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="w-full min-h-screen bg-[#FDFBF7] pt-16 lg:pt-20 pb-16">
      <Suspense fallback={<ProductClient product={product} />}>
        <PersonalizedProductLoader product={product} />
      </Suspense>
    </main>
  );
}
