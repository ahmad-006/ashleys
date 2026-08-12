import "./globals.css";
import Header from "@/components/layout/Header";
import { prisma } from '@/lib/db';
import ClientProviders from "@/components/providers/ClientProviders";

export const metadata = {
  title: "Ashley's | Quality Worth Finding",
  description: "Top quality, limited pieces. First come first serve.",
  icons: {
    icon: '/favicon.png',
  },
};

export default async function RootLayout({ children }) {
  const categories = await prisma.category.findMany({ 
    take: 8,
    orderBy: { name: 'asc' }
  });

  const totalProductsCount = await prisma.product.count();

  return (
    <html
      lang="en"
      className="h-full scroll-smooth"
    >
      <body className="min-h-full flex flex-col font-sans antialiased">
        <ClientProviders>
          <Header categories={categories} totalProductsCount={totalProductsCount} />
          <main className="flex-1 w-full">{children}</main>
        </ClientProviders>
      </body>
    </html>
  );
}
