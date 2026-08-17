import { prisma } from "@/lib/db";

export default async function DashboardStats() {
  const [totalOrders, totalRevenue, totalProducts, pendingOrders] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { totalAmount: true }
    }),
    prisma.product.count(),
    prisma.order.count({ where: { status: 'PENDING' } })
  ]);

  const revenue = totalRevenue._sum.totalAmount || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      <div className="bg-white p-6 border border-[#EAE5DF] rounded-sm shadow-sm">
        <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Total Revenue</span>
        <span className="font-serif text-3xl text-[#1A1A1A]">Rs. {revenue.toLocaleString()}</span>
      </div>
      
      <div className="bg-white p-6 border border-[#EAE5DF] rounded-sm shadow-sm">
        <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Total Orders</span>
        <span className="font-serif text-3xl text-[#1A1A1A]">{totalOrders}</span>
      </div>

      <div className="bg-[#1A1A1A] text-white p-6 rounded-sm shadow-md">
        <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Pending Orders</span>
        <span className="font-serif text-3xl">{pendingOrders}</span>
      </div>

      <div className="bg-white p-6 border border-[#EAE5DF] rounded-sm shadow-sm">
        <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] block mb-2">Total Products</span>
        <span className="font-serif text-3xl text-[#1A1A1A]">{totalProducts}</span>
      </div>
    </div>
  );
}
