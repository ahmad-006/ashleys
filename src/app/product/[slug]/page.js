import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import ProductClient from '@/components/products/ProductClient';

// Ensure dynamic rendering to fetch latest product data
export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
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

  if (!product) {
    notFound();
  }

  return (
    <main className="w-full min-h-screen bg-[#FDFBF7] pt-16 lg:pt-20 pb-16">
      <ProductClient product={product} />
    </main>
  );
}
