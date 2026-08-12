"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleWishlist(productId) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Please log in to add items to your wishlist.", redirect: "/login" };
  }

  const userId = session.user.id;

  try {
    // Find or create the user's wishlist
    let wishlist = await prisma.wishlist.findUnique({
      where: { userId },
      include: { items: true }
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: { userId },
        include: { items: true }
      });
    }

    // Check if item is already in wishlist
    const existingItem = wishlist.items.find(item => item.productId === productId);

    if (existingItem) {
      // Remove it
      await prisma.wishlistItem.delete({
        where: { id: existingItem.id }
      });
    } else {
      // Add it
      await prisma.wishlistItem.create({
        data: {
          wishlistId: wishlist.id,
          productId: productId
        }
      });
    }

    revalidatePath("/wishlist");
    revalidatePath("/collections"); // Revalidate shop pages to update heart icons
    
    return { success: true, added: !existingItem };
  } catch (error) {
    return { error: "Failed to update wishlist" };
  }
}
