"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { sendEmail } from "@/lib/mail";
import { getOrderConfirmationHtml } from "@/lib/emailTemplates";
import { revalidateTag } from "next/cache";

export async function processCheckout(formData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please log in." };
    }

    // Fetch user from DB to verify email status
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return { success: false, error: "User not found." };
    }
    if (!user.emailVerified) {
      return { success: false, error: "You must verify your email address before checking out." };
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
    let totalWeight = 0;
    for (const item of cart.items) {
      const price = item.variant?.price || item.product.price;
      subtotal += price * item.quantity;

      const weight = item.variant?.weight ?? item.product.weight ?? 0;
      totalWeight += weight * item.quantity;
    }
    
    let shipping = 250; // Base rate for up to 1kg
    if (totalWeight > 1) {
      shipping += Math.ceil(totalWeight - 1) * 100; // 100 Rs per additional kg
    }

    const totalAmount = subtotal + shipping;
    
    // Execute Order creation in a secure Transaction
    const order = await prisma.$transaction(async (tx) => {
      
      // 0. Atomic Inventory Decrement
      for (const item of cart.items) {
        if (item.variantId) {
          const result = await tx.productVariant.updateMany({
            where: { 
              id: item.variantId,
              inventoryCount: { gte: item.quantity }
            },
            data: { inventoryCount: { decrement: item.quantity } }
          });
          if (result.count === 0) throw new Error(`Out of stock: ${item.product.name} (Variant)`);
        } else {
          const result = await tx.product.updateMany({
            where: { 
              id: item.productId,
              inventoryCount: { gte: item.quantity }
            },
            data: { inventoryCount: { decrement: item.quantity } }
          });
          if (result.count === 0) throw new Error(`Out of stock: ${item.product.name}`);
        }
      }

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
        },
        include: {
          orderItems: {
            include: {
              product: true,
              variant: true
            }
          }
        }
      });
      
      // 3. Clear DB Cart
      await tx.cartItem.deleteMany({ 
        where: { cartId: cart.id } 
      });
      
      return newOrder;
    });

    // Purge cache to reflect updated stock
    revalidateTag('catalog', 'max');
    revalidateTag('products', 'max');

    // Send Order Confirmation Email asynchronously
    if (user.email) {
      sendEmail({
        to: user.email,
        subject: `Order Confirmation #${order.id.slice(-8).toUpperCase()} - Ashley's`,
        html: getOrderConfirmationHtml(order, user)
      }).catch(err => console.error("Failed to send order confirmation email:", err));
    }

    // Notify all admins asynchronously
    prisma.user.findMany({ where: { role: 'ADMIN' }, select: { email: true } })
      .then(async (admins) => {
        const { getAdminNewOrderAlertHtml } = await import('@/lib/emailTemplates');
        const adminHtml = getAdminNewOrderAlertHtml(order, user);
        
        admins.forEach(admin => {
          if (admin.email) {
            sendEmail({
              to: admin.email,
              subject: `🚨 New Order #${order.id.slice(-8).toUpperCase()} - Rs. ${order.totalAmount.toLocaleString()}`,
              html: adminHtml
            }).catch(err => console.error("Failed to send admin alert to:", admin.email, err));
          }
        });
      })
      .catch(err => console.error("Failed to fetch admins for notification:", err));
    
    return { success: true, orderId: order.id };
    
  } catch (error) {
    console.error("Checkout Error:", error);
    return { success: false, error: "An unexpected error occurred processing your order." };
  }
}
