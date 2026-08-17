import { prisma } from "@/lib/db";
import AdminOrdersClient from "./AdminOrdersClient";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function OrdersFetcher() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user || user.role !== "ADMIN") redirect("/");

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: { name: true, email: true }
      },
      orderItems: {
        include: {
          product: { select: { name: true, imageUrl: true } },
          variant: true
        }
      },
      shippingAddress: true,
    }
  });

  return <AdminOrdersClient initialOrders={orders} />;
}
