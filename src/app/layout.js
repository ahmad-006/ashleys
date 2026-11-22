import { Suspense } from "react";
import "./globals.css";
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Header from "@/components/layout/Header";
import CatalogueFooter from "@/components/layout/CatalogueFooter";
import ClientProviders from "@/components/providers/ClientProviders";
import CartDrawer from '@/components/cart/CartDrawer';
import CartSync from '@/components/cart/CartSync';
import { getLayoutData } from '@/lib/data/layout';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://ashleys-eosin.vercel.app'),
  title: "Ashley's — The Catalogue | Quality Worth Finding",
  description: "A curated collector's catalogue of limited drops, rare textiles, haute parfumerie, and heritage craft. First come, first served.",
  openGraph: {
    title: "Ashley's — The Catalogue | Quality Worth Finding",
    description: "A curated collector's catalogue of limited drops, rare textiles, haute parfumerie, and heritage craft. First come, first served.",
    url: '/',
    siteName: "Ashley's",
    locale: 'en_PK',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: "Ashley's — The Catalogue",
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

export default async function RootLayout({ children }) {
  const { categories, totalProductsCount, featuredProducts } = await getLayoutData();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`h-full scroll-smooth ${cormorant.variable} ${inter.variable}`}
    >
      <body className="min-h-full flex flex-col font-sans antialiased bg-[#F7F3EC] text-[#16130F]" suppressHydrationWarning>
        {/* WCAG 2.2 AA Skip Link (Spec G-6) */}
        <a 
          href="#content" 
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 z-[9999] px-4 py-2.5 bg-[#16130F] text-[#F7F3EC] text-xs font-sans tracking-[0.15em] uppercase border border-[#B08D4F] shadow-lg outline-none focus:ring-2 focus:ring-[#16130F] focus:ring-offset-2 focus:ring-offset-[#F7F3EC]"
        >
          Skip to main content
        </a>
        
        <ClientProviders>
          <CartSync />
          <CartDrawer />
          <Toaster 
            position="bottom-center" 
            toastOptions={{ 
              style: { 
                background: '#16130F', 
                color: '#F7F3EC', 
                border: '1px solid #B08D4F', 
                borderRadius: '0px', 
                fontFamily: 'var(--font-sans)', 
                fontSize: '13px' 
              } 
            }} 
          />
          <AnnouncementBar />
          <Suspense fallback={<div className="h-[63px] bg-[#FDFBF7] border-b border-[#DDD5C5]" />}>
            <Header categories={categories} totalProductsCount={totalProductsCount} featuredProducts={featuredProducts} />
          </Suspense>
          <main id="content" className="flex-1 w-full">{children}</main>
          <CatalogueFooter />
        </ClientProviders>
      </body>
    </html>
  );
}
