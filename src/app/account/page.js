import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import AccountDashboard from "./AccountDashboard";
import ForceLogout from "@/components/auth/ForceLogout";

export const metadata = {
  title: "My Account | Ashley's",
  description: "Manage your Ashley's account, addresses, and orders.",
};

export default async function AccountPage() {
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

  const defaultAddress = user.addresses.find(a => a.isDefault) || user.addresses[0];
  const pendingOrders = user.orders.filter(o => o.status === 'PENDING' || o.status === 'PROCESSING');
  const pastOrders = user.orders.filter(o => o.status === 'SHIPPED' || o.status === 'DELIVERED' || o.status === 'CANCELLED');

  return (
    <main className="min-h-screen bg-[#FDFBF7] py-20 px-4">
      <AccountDashboard user={user} pendingOrders={pendingOrders} pastOrders={pastOrders} />
    </main>
  );
}
