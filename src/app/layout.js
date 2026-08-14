import "./globals.css";
import Header from "@/components/layout/Header";
import { prisma } from '@/lib/db';
import ClientProviders from "@/components/providers/ClientProviders";
import { Toaster } from 'sonner';
import CartDrawer from '@/components/cart/CartDrawer';
import CartSync from '@/components/cart/CartSync';

export const metadata = {
  title: "Ashley's | Quality Worth Finding",
  description: "Top quality, limited pieces. First come first serve.",
  icons: {
    icon: '/favicon.png',
  },
};

import { unstable_cache } from 'next/cache';

const getLayoutData = unstable_cache(
  async () => {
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
  },
  ['layout-data'],
  { revalidate: 3600, tags: ['categories', 'products'] }
);

export default async function RootLayout({ children }) {
  const { categories, totalProductsCount, featuredProducts } = await getLayoutData();

  return (
    <html
      lang="en"
      className="h-full scroll-smooth"
    >
      <body className="min-h-full flex flex-col font-sans antialiased" suppressHydrationWarning>
        <ClientProviders>
          <CartSync />
          <CartDrawer />
          <Header categories={categories} totalProductsCount={totalProductsCount} featuredProducts={featuredProducts} />
          <main className="flex-1 w-full">{children}</main>
          <Toaster />
        </ClientProviders>
      </body>
    </html>
  );
}
