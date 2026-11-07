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
    return <WishlistGrid initialItems={[]} isGuest={true} />;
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

  return <WishlistGrid initialItems={items} isGuest={false} />;
}

function WishlistSkeleton() {
  return (
    <div className="w-full flex flex-col gap-8 animate-pulse">
      <div className="h-8 w-48 bg-[#E6DFD0]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col bg-[#F7F3EC]">
            <div className="aspect-[4/5] w-full bg-[#E6DFD0] border border-[#DDD5C5]" />
            <div className="pt-3 pb-4 space-y-2">
              <div className="h-3 w-16 bg-[#E6DFD0]" />
              <div className="h-4 w-3/4 bg-[#E6DFD0]" />
              <div className="h-4 w-1/3 bg-[#E6DFD0]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <main className="min-h-screen bg-[#F7F3EC] py-16 sm:py-24 px-4 sm:px-8">
      <div className="max-w-[1440px] mx-auto">
        <Suspense fallback={<WishlistSkeleton />}>
          <WishlistFetcher />
        </Suspense>
      </div>
    </main>
  );
}
