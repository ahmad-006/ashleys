import { prisma } from "@/lib/db";
import AdminProductClient from "./AdminProductClient";

export default async function ProductsFetcher() {
  const products = await prisma.product.findMany({
    include: { category: true, variants: true },
    orderBy: { createdAt: 'desc' }
  });

  const categories = await prisma.category.findMany();

  return <AdminProductClient products={products} categories={categories} />;
}
