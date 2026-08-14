"use client";

import { useState } from "react";
import { Playfair_Display } from "next/font/google";
import { toast } from "sonner";
import { updateOrderStatus } from "@/app/actions/admin";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function AdminOrdersClient({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);
  const [updatingId, setUpdatingId] = useState(null);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    
    // Optimistic update
    const previousOrders = [...orders];
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res?.error) {
        setOrders(previousOrders); // revert
        toast.error(res.error);
      } else {
        toast.success(`Order status updated to ${newStatus}`);
      }
    } catch (error) {
      setOrders(previousOrders); // revert
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className={`font-serif text-3xl md:text-4xl text-[#1A1A1A] mb-2 ${playfair.className}`}>Manage Orders</h1>
          <p className="font-sans text-sm text-[#666666]">View and update customer orders.</p>
        </div>
      </div>

      <div className="bg-white border border-[#EAE5DF] rounded-sm overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-[#FDFBF7] border-b border-[#EAE5DF]">
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Order Details</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Customer</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Total</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Payment / Delivery</th>
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} className="border-b border-[#EAE5DF] last:border-0 hover:bg-[#FDFBF7] transition-colors">
                  <td className="p-4">
                    <p className="font-serif text-lg text-[#1A1A1A] mb-1">#{order.id.slice(-6).toUpperCase()}</p>
                    <p className="font-sans text-[10px] text-[#8A8784] uppercase tracking-wider mb-2">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex -space-x-2">
                      {order.orderItems.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="w-8 h-8 rounded-full border-2 border-white bg-[#F4F0E8] overflow-hidden" title={item.product.name}>
                          {item.product.imageUrl && <img src={item.product.imageUrl} className="w-full h-full object-cover mix-blend-multiply" />}
                        </div>
                      ))}
                      {order.orderItems.length > 3 && (
                        <div className="w-8 h-8 rounded-full border-2 border-white bg-[#1A1A1A] text-white flex items-center justify-center font-sans text-[8px]">
                          +{order.orderItems.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-sans text-sm text-[#1A1A1A] font-medium">{order.shippingAddress?.fullName || order.user?.name || 'Guest'}</p>
                    <p className="font-sans text-xs text-[#666666]">{order.user?.email}</p>
                    <p className="font-sans text-[10px] text-[#8A8784] mt-1">{order.shippingAddress?.phone}</p>
                  </td>
                  <td className="p-4 font-sans text-sm text-[#1A1A1A] font-medium">
                    Rs. {order.totalAmount.toLocaleString()}
                  </td>
                  <td className="p-4">
                    <p className="font-sans text-xs text-[#1A1A1A] mb-1">Method: {order.paymentMethod}</p>
                    <p className="font-sans text-[10px] text-[#666666] leading-tight">
                      {order.shippingAddress?.city}, {order.shippingAddress?.country}
                    </p>
                  </td>
                  <td className="p-4">
                    <select 
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="h-9 border border-[#EAE5DF] bg-white px-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] rounded-sm cursor-pointer disabled:opacity-50"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="PROCESSING">Processing</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-12 text-center font-sans text-sm text-[#8A8784]">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
