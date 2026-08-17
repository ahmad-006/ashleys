import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkOrders() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      user: true,
      orderItems: { include: { product: true } }
    }
  });

  console.log(JSON.stringify(orders.map(o => ({
    id: o.id,
    status: o.status,
    paymentStatus: o.paymentStatus,
    user: o.user?.email,
    items: o.orderItems.map(i => i.product.name)
  })), null, 2));
}

checkOrders().catch(console.error).finally(() => prisma.$disconnect());
