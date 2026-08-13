import { prisma } from "@/lib/db";
import { Playfair_Display } from "next/font/google";
import AdminProductClient from "./AdminProductClient";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true, variants: true },
    orderBy: { createdAt: 'desc' }
  });

  const categories = await prisma.category.findMany();

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Catalog</span>
          <h1 className={`font-serif text-4xl text-[#1A1A1A] ${playfair.className}`}>Manage Products</h1>
        </div>
      </div>

      <AdminProductClient products={products} categories={categories} />
    </div>
  );
}
