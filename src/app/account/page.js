import { Suspense } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import AccountDashboard from "./AccountDashboard";
import ForceLogout from "@/components/auth/ForceLogout";

export const metadata = {
  title: "My Account | Ashley's",
  description: "Manage your Ashley's account, addresses, and orders.",
};

async function AccountFetcher() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // Fetch full user details with relations
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      addresses: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        include: {
          orderItems: {
            include: {
              product: true,
              variant: true
            }
          }
        }
      }
    }
  });

  if (!user) {
    // Session exists but user was deleted in DB (orphaned session).
    // Force a client-side logout to destroy the cookie and avoid infinite redirect loops.
    return <ForceLogout />;
  }

  const pendingOrders = user.orders.filter(o => o.status === 'PENDING' || o.status === 'PROCESSING');
  const pastOrders = user.orders.filter(o => o.status === 'SHIPPED' || o.status === 'DELIVERED' || o.status === 'CANCELLED');

  return (
    <AccountDashboard user={user} pendingOrders={pendingOrders} pastOrders={pastOrders} />
  );
}

function AccountSkeleton() {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 animate-pulse">
      <div className="h-10 bg-gray-200/50 rounded w-1/4 mb-4"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 h-64 bg-gray-200/50 rounded-sm"></div>
        <div className="lg:col-span-2 h-96 bg-gray-200/50 rounded-sm"></div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="min-h-screen bg-[#FDFBF7] py-20 px-4">
      <Suspense fallback={<AccountSkeleton />}>
        <AccountFetcher />
      </Suspense>
    </main>
  );
}
