import { Suspense } from "react";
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

async function CheckoutFetcher() {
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

function CheckoutSkeleton() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-6">
        <div className="h-8 bg-gray-200/60 rounded w-1/4 mb-8"></div>
        <div className="h-64 bg-gray-200/40 rounded-sm"></div>
        <div className="h-64 bg-gray-200/40 rounded-sm"></div>
      </div>
      <div className="lg:col-span-5 h-[600px] bg-gray-200/40 rounded-sm"></div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-[#FDFBF7] py-10 px-4 sm:px-6 md:px-12">
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutFetcher />
      </Suspense>
    </main>
  );
}
