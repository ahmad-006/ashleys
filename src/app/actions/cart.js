"use server"

import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function syncCartToDb(items) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  try {
    let cart = await prisma.cart.findUnique({ where: { userId: session.user.id } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: session.user.id } });
    }

    // Clear existing and replace with new sync
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    if (items && items.length > 0) {
      await prisma.cartItem.createMany({
        data: items.map(item => ({
          cartId: cart.id,
          productId: item.productId,
          variantId: item.variantId || null,
          quantity: item.quantity
        }))
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Cart sync error:", error);
    return { error: "Failed to sync cart" };
  }
}

export async function mergeCartWithDb(localItems = []) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  try {
    let cart = await prisma.cart.findUnique({ 
      where: { userId: session.user.id },
      include: { items: true }
    });

    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: session.user.id } });
      cart.items = [];
    }

    // Merge logic: Combine localItems and db items.
    const mergedMap = new Map();

    // 1. Add DB items to map
    for (const dbItem of cart.items) {
      const key = dbItem.variantId ? `${dbItem.productId}-${dbItem.variantId}` : `${dbItem.productId}-base`;
      mergedMap.set(key, { ...dbItem });
    }

    // 2. Add/Merge local items
    for (const localItem of localItems) {
      const key = localItem.cartItemId;
      if (mergedMap.has(key)) {
        // If item exists in DB, add quantities
        const existing = mergedMap.get(key);
        existing.quantity += localItem.quantity;
      } else {
        mergedMap.set(key, {
          productId: localItem.productId,
          variantId: localItem.variantId || null,
          quantity: localItem.quantity
        });
      }
    }

    // 3. Save merged items to DB
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    
    const itemsToCreate = Array.from(mergedMap.values()).map(item => ({
      cartId: cart.id,
      productId: item.productId,
      variantId: item.variantId || null,
      quantity: item.quantity
    }));

    if (itemsToCreate.length > 0) {
      await prisma.cartItem.createMany({ data: itemsToCreate });
    }

    // 4. Return the fully hydrated merged cart
    return await getCartFromDb();

  } catch (error) {
    console.error("Cart merge error:", error);
    return { error: "Failed to merge cart" };
  }
}

export async function getCartFromDb() {
  const session = await auth();
  if (!session?.user?.id) return { items: [] };

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: {
              include: { variants: true }
            },
            variant: true
          }
        }
      }
    });

    if (!cart) return { items: [] };

    const formattedItems = cart.items.map(item => ({
      cartItemId: item.variantId ? `${item.productId}-${item.variantId}` : `${item.productId}-base`,
      productId: item.productId,
      variantId: item.variantId,
      product: item.product,
      variant: item.variant,
      quantity: item.quantity
    }));

    return { items: formattedItems };
  } catch (error) {
    console.error("Cart fetch error:", error);
    return { items: [] };
  }
}
