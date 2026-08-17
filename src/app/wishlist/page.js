import { Suspense } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import WishlistGrid from "./WishlistGrid";

export const metadata = {
  title: "My Wishlist | Ashley's",
  description: "View and manage your saved items.",
};

async function WishlistFetcher() {
  const session = await auth();
  
  if (!session?.user) {
    redirect("/login");
  }

  const wishlist = await prisma.wishlist.findUnique({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          product: true,
        },
        orderBy: {
          createdAt: 'desc'
        }
      }
    }
  });

  const items = wishlist?.items || [];

  return <WishlistGrid initialItems={items} />;
}

function WishlistSkeleton() {
  return (
    <div className="w-full flex flex-col gap-8 animate-pulse">
      <div className="h-10 w-48 bg-gray-200/60 rounded"></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-[3/4] bg-gray-200/50 rounded-sm"></div>
            <div className="h-5 bg-gray-200/60 w-3/4 rounded mt-2"></div>
            <div className="h-4 bg-gray-200/40 w-1/3 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <main className="min-h-screen bg-[#FDFBF7] py-24 px-4">
      <div className="max-w-[1200px] mx-auto">
        <Suspense fallback={<WishlistSkeleton />}>
          <WishlistFetcher />
        </Suspense>
      </div>
    </main>
  );
}
