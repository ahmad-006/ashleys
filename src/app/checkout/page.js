import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import CheckoutClient from "./CheckoutClient";
import ForceLogout from "@/components/auth/ForceLogout";
import UnverifiedGuard from "@/components/auth/UnverifiedGuard";

export const metadata = {
  title: "Checkout | Ashley's",
  description: "Secure checkout for Ashley's.",
};

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const userWithAddresses = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { 
      addresses: { 
        orderBy: [
          { isDefault: 'desc' },
          { createdAt: 'desc' }
        ]
      } 
    }
  });

  if (!userWithAddresses) {
    return <ForceLogout />;
  }

  // Guard: User must be verified to access checkout page at all
  if (!userWithAddresses.emailVerified) {
    return <UnverifiedGuard />;
  }

  // Fetch user's cart from DB to ensure prices are accurate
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
    redirect("/all-products");
  }

  // Format cart for client
  const formattedCart = {
    ...cart,
    items: cart.items.map(item => ({
      ...item,
      price: item.variant?.price || item.product.price
    }))
  };

  return <CheckoutClient cart={formattedCart} user={userWithAddresses} addresses={userWithAddresses.addresses} />;
}
