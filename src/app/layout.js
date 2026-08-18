import "./globals.css";
import Header from "@/components/layout/Header";
import { prisma } from '@/lib/db';
import ClientProviders from "@/components/providers/ClientProviders";
import CartDrawer from '@/components/cart/CartDrawer';
import CartSync from '@/components/cart/CartSync';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys-eosin.vercel.app'),
  title: "Ashley's | Quality Worth Finding",
  description: "Top quality, limited pieces. First come first serve.",
  openGraph: {
    title: "Ashley's | Quality Worth Finding",
    description: "Top quality, limited pieces. First come first serve.",
    url: '/',
    siteName: "Ashley's",
    locale: 'en_PK',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: "Ashley's - Quality Worth Finding",
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
  },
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
