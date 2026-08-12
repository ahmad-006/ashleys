import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import WishlistGrid from "./WishlistGrid";

export const metadata = {
  title: "My Wishlist | Ashley's",
  description: "View and manage your saved items.",
};

export default async function WishlistPage() {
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

  return (
    <main className="min-h-screen bg-[#FDFBF7] py-24 px-4">
      <div className="max-w-[1200px] mx-auto">
        <WishlistGrid initialItems={items} />
      </div>
    </main>
  );
}
