import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import AdminOrdersClient from "./AdminOrdersClient";

export const metadata = {
  title: "Manage Orders | Admin | Ashley's",
};

export default async function AdminOrdersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user || user.role !== "ADMIN") {
    redirect("/");
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        }
      },
      orderItems: {
        include: {
          product: {
            select: { name: true, imageUrl: true }
          },
          variant: true
        }
      },
      shippingAddress: true,
    }
  });

  return (
    <div className="animate-in fade-in duration-300">
      <AdminOrdersClient initialOrders={orders} />
    </div>
  );
}
