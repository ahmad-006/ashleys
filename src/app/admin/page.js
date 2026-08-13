import { prisma } from "@/lib/db";
import { Playfair_Display } from "next/font/google";
import Link from "next/link";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default async function AdminOverview() {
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
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <h1 className={`font-serif text-4xl text-[#1A1A1A] mb-8 ${playfair.className}`}>Dashboard Overview</h1>
      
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
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border border-[#EAE5DF] rounded-sm p-8 flex flex-col justify-center items-center text-center shadow-sm">
          <div className="w-16 h-16 bg-[#F4F0E8] rounded-full flex items-center justify-center mb-6">
            <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A] mb-3">Order Management</h2>
          <p className="font-sans text-sm text-[#666666] mb-6 max-w-sm">
            View pending orders, update shipping statuses, and process customer requests.
          </p>
          <Link href="/admin/orders" className="border border-[#1A1A1A] text-[#1A1A1A] px-8 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#F4F0E8] transition-colors rounded-sm">
            Manage Orders
          </Link>
        </div>

        <div className="bg-white border border-[#EAE5DF] rounded-sm p-8 flex flex-col justify-center items-center text-center shadow-sm">
          <div className="w-16 h-16 bg-[#F4F0E8] rounded-full flex items-center justify-center mb-6">
            <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A] mb-3">Inventory & Products</h2>
          <p className="font-sans text-sm text-[#666666] mb-6 max-w-sm">
            Add new products to the catalog, update pricing, and manage stock variants.
          </p>
          <Link href="/admin/products" className="bg-[#1A1A1A] text-white px-8 py-3 font-sans text-[10px] uppercase tracking-widest hover:bg-[#3A3532] transition-colors rounded-sm">
            Manage Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
