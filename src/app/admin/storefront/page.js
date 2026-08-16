import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import StorefrontClient from "./StorefrontClient";
import { seedHomepageSections } from "@/app/actions/admin";

export const metadata = {
  title: "Storefront Settings | Ashley's Admin",
};

export default async function AdminStorefrontPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (!dbUser || dbUser.role !== "ADMIN") redirect("/");

  // Ensure sections exist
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
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#1A1A1A] mb-2">Storefront</h1>
        <p className="font-sans text-sm text-[#8A8784]">Manage your homepage layout, dynamic banners, and featured collections.</p>
      </div>
      
      <StorefrontClient 
        initialBanners={banners} 
        initialSections={sections} 
        categories={categories}
      />
    </div>
  );
}
