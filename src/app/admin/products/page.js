import { Playfair_Display } from "next/font/google";
import { Suspense } from "react";
import ProductsFetcher from "./ProductsFetcher";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

function ProductsSkeleton() {
  return (
    <div className="space-y-4 animate-pulse mt-4">
      <div className="flex justify-between items-center mb-6">
        <div className="h-10 bg-[#F4F1ED] rounded w-64"></div>
        <div className="h-10 bg-[#F4F1ED] rounded w-32"></div>
      </div>
      <div className="h-[500px] bg-white border border-[#EAE5DF] rounded-sm w-full"></div>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Catalog</span>
          <h1 className={`font-serif text-4xl text-[#1A1A1A] ${playfair.className}`}>Manage Products</h1>
        </div>
      </div>

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsFetcher />
      </Suspense>
    </div>
  );
}
