"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";

export async function processCheckout(formData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in." };
    }
    
    // Extract Address Data
    const street = formData.get("street");
    const city = formData.get("city");
    const state = formData.get("state");
    const postalCode = formData.get("postalCode");
    
    if (!street || !city || !state || !postalCode) {
      return { success: false, error: "Please fill in all address fields." };
    }

    // Fetch user's cart securely from DB
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: { 
        items: { 
          include: { 
            product: true, 
            variant: true 
          } 
        } 
      }
    });
    
    if (!cart || cart.items.length === 0) {
      return { success: false, error: "Your cart is empty." };
    }
    
    // Calculate total amount natively to prevent tampering
    let subtotal = 0;
    for (const item of cart.items) {
      const price = item.variant?.price || item.product.price;
      subtotal += price * item.quantity;
    }
    
    const shipping = 250;
    const totalAmount = subtotal + shipping;
    
    // Execute Order creation in a secure Transaction
    const order = await prisma.$transaction(async (tx) => {
      
      // 1. Find or Create Shipping Address
      let address = await tx.address.findFirst({
        where: {
          userId: session.user.id,
          street, 
          city, 
          state, 
          postalCode
        }
      });

      if (!address) {
        // Make all old addresses not default
        await tx.address.updateMany({
          where: { userId: session.user.id },
          data: { isDefault: false }
        });

        address = await tx.address.create({
          data: {
            street, 
            city, 
            state, 
            postalCode, 
            country: "Pakistan",
            userId: session.user.id,
            isDefault: true
          }
        });
      } else {
        // If reusing an existing address, ensure it becomes the new default
        if (!address.isDefault) {
          await tx.address.updateMany({
            where: { userId: session.user.id },
            data: { isDefault: false }
          });
          address = await tx.address.update({
            where: { id: address.id },
            data: { isDefault: true }
          });
        }
      }
      
      // 2. Create Order and OrderItems
      const paymentMethod = formData.get("paymentMethod") || "BANK_TRANSFER";
      
      const newOrder = await tx.order.create({
        data: {
          totalAmount,
          userId: session.user.id,
          shippingAddressId: address.id,
          status: "PENDING",
          paymentMethod: paymentMethod,
          paymentStatus: paymentMethod === "BANK_TRANSFER" ? "PENDING" : "VERIFYING", // COD doesn't require upfront proof but usually stays VERIFYING or similar, let's keep PENDING for now
          orderItems: {
            create: cart.items.map(item => ({
              quantity: item.quantity,
              priceAtPurchase: item.variant?.price || item.product.price,
              productId: item.productId,
              variantId: item.variantId
            }))
          }
        }
      });
      
      // 3. Clear DB Cart
      await tx.cartItem.deleteMany({ 
        where: { cartId: cart.id } 
      });
      
      return newOrder;
    });
    
    return { success: true, orderId: order.id };
    
  } catch (error) {
    console.error("Checkout Error:", error);
    return { success: false, error: "An unexpected error occurred processing your order." };
  }
}
