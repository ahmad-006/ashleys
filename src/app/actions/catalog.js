"use server";
import { prisma } from "@/lib/db";

export async function getProductsByCategory(slug) {
  try {
    const products = await prisma.product.findMany({
      where: { 
        category: { slug },
        inventoryCount: { gt: 0 } 
      },
      take: 3,
      orderBy: { createdAt: 'desc' }
    });
    return products;
  } catch (error) {
    console.error("Failed to fetch products for category", error);
    return [];
  }
}
