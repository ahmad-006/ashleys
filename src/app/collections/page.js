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
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-16 animate-pulse flex flex-col gap-8">
      <div className="h-8 w-48 bg-[#E6DFD0] mx-auto" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] bg-[#E6DFD0] border border-[#DDD5C5]" />
        ))}
      </div>
    </div>
  );
}

export default function CollectionsPage() {
  return (
    <main className="min-h-screen bg-[#F7F3EC] pt-12 pb-24">
      <Suspense fallback={<CollectionsSkeleton />}>
        <CollectionsFetcher />
      </Suspense>
    </main>
  );
}
