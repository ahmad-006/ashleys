import { prisma } from "@/lib/db";
import StorefrontClient from "./StorefrontClient";
import { seedHomepageSections } from "@/app/actions/admin";

export default async function StorefrontFetcher() {
  await seedHomepageSections();

  const [banners, sections, categories] = await Promise.all([
    prisma.banner.findMany({
      orderBy: { order: 'asc' }
    }),
    prisma.homepageSection.findMany({
      orderBy: { order: 'asc' },
      include: {
        category: {
          select: { name: true }
        }
      }
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' }
    })
  ]);

  return (
    <StorefrontClient 
      initialBanners={banners} 
      initialSections={sections} 
      categories={categories}
    />
  );
}
