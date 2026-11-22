import { Suspense } from "react";
import { prisma } from "@/lib/db";
import CategoryGrid from "@/components/categories/CategoryGrid";
import Container from "@/components/ui/Container";
import { CollectionTileSkeleton } from "@/components/categories/CollectionTile";

export const metadata = {
  title: "Curated Collections | Ashley's",
  description: "Explore all archival departments and collections from Ashley's.",
};

async function CollectionsFetcher() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return (
    <CategoryGrid
      title="Curated Collections"
      categories={categories}
      hideViewAll={true}
    />
  );
}

/**
 * CollectionsSkeleton (Spec CP-1: 1:1 Parity Skeleton)
 * Exactly reproduces the header, breadcrumbs, department count, and grid geometry
 * to eliminate layout shifts (CLS <= 0.05).
 */
function CollectionsSkeleton() {
  return (
    <section className="w-full py-10 sm:py-14 lg:py-16 bg-[#F7F3EC] border-b border-[#DDD5C5]">
      <Container>
        {/* Header Skeleton */}
        <div className="mb-10 sm:mb-14 pb-8 border-b border-[#DDD5C5] animate-pulse">
          <div className="h-3 w-36 bg-[#E6DFD0] mb-4" />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <div className="h-3 w-48 bg-[#E6DFD0]" />
              <div className="h-10 w-72 sm:w-96 bg-[#E6DFD0]" />
              <div className="h-4 w-64 sm:w-80 bg-[#E6DFD0]" />
            </div>
            <div className="h-8 w-44 bg-[#E6DFD0]" />
          </div>
        </div>

        {/* Grid Skeleton (4 columns matching CategoryGrid) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <CollectionTileSkeleton key={i} aspectRatio="3/4" />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function CollectionsPage() {
  return (
    <main id="content" className="min-h-screen bg-[#F7F3EC]">
      <Suspense fallback={<CollectionsSkeleton />}>
        <CollectionsFetcher />
      </Suspense>
    </main>
  );
}
