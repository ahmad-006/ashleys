import { prisma } from "@/lib/db";
import CategoryGrid from "@/components/categories/CategoryGrid";

export const metadata = {
  title: "Collections | Ashley's",
  description: "Explore all curated collections from Ashley's.",
};

export default async function CollectionsPage() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  return (
    <main className="min-h-screen bg-[#FDFBF7] pt-20">
      <CategoryGrid title="All Collections" categories={categories} hideViewAll={true} />
    </main>
  );
}
