import { Suspense } from "react";
import { prisma } from "@/lib/db";
import CategoryGrid from "@/components/categories/CategoryGrid";

export const metadata = {
  title: "Collections | Ashley's",
  description: "Explore all curated collections from Ashley's.",
};

async function CollectionsFetcher() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  return <CategoryGrid title="All Collections" categories={categories} hideViewAll={true} />;
}

function CollectionsSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 animate-pulse flex flex-col gap-8">
      <div className="h-10 w-48 bg-gray-200/60 rounded"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] bg-gray-200/50 rounded-sm"></div>
        ))}
      </div>
    </div>
  );
}

export default function CollectionsPage() {
  return (
    <main className="min-h-screen bg-[#FDFBF7] pt-20">
      <Suspense fallback={<CollectionsSkeleton />}>
        <CollectionsFetcher />
      </Suspense>
    </main>
  );
}
