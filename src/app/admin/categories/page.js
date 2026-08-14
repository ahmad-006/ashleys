import { prisma } from "@/lib/db";
import { Playfair_Display } from "next/font/google";
import AdminCategoryClient from "./AdminCategoryClient";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

import { Suspense } from "react";

async function CategoriesList() {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return <AdminCategoryClient categories={categories} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Organization</span>
          <h1 className={`font-serif text-4xl text-[#1A1A1A] ${playfair.className}`}>Manage Categories</h1>
        </div>
      </div>

      <Suspense fallback={<div className="py-10 text-center text-gray-500">Loading categories...</div>}>
        <CategoriesList />
      </Suspense>
    </div>
  );
}
