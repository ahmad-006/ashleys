import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { prisma } from '@/lib/db';
import { auth } from '@/auth';
import { getProductData } from '@/lib/data/product';
import ProductClient from '@/components/products/ProductClient';
import ProductSkeleton from '@/components/products/ProductSkeleton';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Container from '@/components/ui/Container';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductData(slug);
  
  if (!product) return { title: "Not Found" };
  
  return {
    title: `${product.name} | Ashley's`,
    description: product.description,
    openGraph: {
      title: `${product.name} | Ashley's`,
      description: product.description,
      url: `/product/${slug}`,
      images: [
        {
          url: product.imageUrl || '/og-image.jpg',
          width: 800,
          height: 1000,
          alt: product.name,
        }
      ],
      type: 'website',
    }
  };
}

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

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Collections", href: "/collections" },
    ...(product.category
      ? [{ label: product.category.name, href: `/collections/${product.category.slug}` }]
      : []),
    { label: product.name, href: `/product/${product.slug}` },
  ];

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.imageUrl,
    description: product.description,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'PKR',
      availability: product.inventoryCount > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    }
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys.pk'}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Collections',
        item: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys.pk'}/collections`,
      },
      ...(product.category
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: product.category.name,
              item: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys.pk'}/collections/${product.category.slug}`,
            },
            {
              '@type': 'ListItem',
              position: 4,
              name: product.name,
              item: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys.pk'}/product/${product.slug}`,
            },
          ]
        : [
            {
              '@type': 'ListItem',
              position: 3,
              name: product.name,
              item: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys.pk'}/product/${product.slug}`,
            },
          ]),
    ],
  };

  return (
    <main className="w-full min-h-screen bg-[#F7F3EC] pt-6 sm:pt-8 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Container className="mb-6 sm:mb-8">
        <Breadcrumbs items={breadcrumbItems} />
      </Container>
      <Suspense fallback={<ProductSkeleton />}>
        <PersonalizedProductLoader product={product} />
      </Suspense>
    </main>
  );
}
