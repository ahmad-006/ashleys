import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import { prisma } from '@/lib/db';

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Ashley's | Unwind the Beauty",
  description: "Top quality, limited pieces. First come first serve.",
};

export default async function RootLayout({ children }) {
  const categories = await prisma.category.findMany({ 
    take: 8,
    orderBy: { name: 'asc' }
  });

  return (
    <html
      lang="en"
      className="h-full scroll-smooth"
    >
      <body className={`${playfair.variable} ${inter.variable} min-h-full flex flex-col font-sans antialiased`}>
        <Header categories={categories} />
        <main className="flex-1 w-full">{children}</main>
      </body>
    </html>
  );
}
