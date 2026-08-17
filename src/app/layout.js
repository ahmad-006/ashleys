import "./globals.css";
import Header from "@/components/layout/Header";
import { prisma } from '@/lib/db';
import ClientProviders from "@/components/providers/ClientProviders";
import CartDrawer from '@/components/cart/CartDrawer';
import CartSync from '@/components/cart/CartSync';

export const metadata = {
  title: "Ashley's | Quality Worth Finding",
  description: "Top quality, limited pieces. First come first serve.",
  icons: {
    icon: '/favicon.png',
  },
};

import { getLayoutData } from '@/lib/data/layout';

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
        </ClientProviders>
      </body>
    </html>
  );
}
