"use client";

import { useState, useTransition, useOptimistic } from "react";
import { Playfair_Display } from "next/font/google";
import { toast } from "sonner";
import { updateOrderStatus } from "@/app/actions/admin";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function AdminOrdersClient({ initialOrders }) {
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, orderId: null, action: null });
  const [isPending, startTransition] = useTransition();

  const [optimisticOrders, dispatchOrders] = useOptimistic(
    initialOrders,
    (state, action) => {
      if (action.type === 'UPDATE_STATUS') {
        return state.map(o => o.id === action.payload.orderId ? { ...o, status: action.payload.newStatus } : o);
      }
      if (action.type === 'UPDATE_PAYMENT') {
        return state.map(o => o.id === action.payload.orderId ? { ...o, paymentStatus: action.payload.newStatus } : o);
      }
      return state;
    }
  );

  const handleStatusChange = (orderId, newStatus) => {
    startTransition(async () => {
      dispatchOrders({ type: 'UPDATE_STATUS', payload: { orderId, newStatus } });
      const res = await updateOrderStatus(orderId, newStatus);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(`Order status updated to ${newStatus}`);
      }
    });
  };

  const handlePaymentVerification = () => {
    if (!paymentModal.orderId || !paymentModal.action) return;
    
    const { orderId, action } = paymentModal;
    setPaymentModal({ isOpen: false, orderId: null, action: null });
    
    startTransition(async () => {
      dispatchOrders({ type: 'UPDATE_PAYMENT', payload: { orderId, newStatus: action } });
      try {
        const res = await fetch('/api/admin/orders/payment', {
          method: 'POST',
          body: JSON.stringify({ orderId, paymentStatus: action })
        });
        if (!res.ok) throw new Error();
        toast.success(`Payment ${action === 'PAID' ? 'Verified' : 'Declined'}`);
      } catch {
        toast.error("Failed to verify payment");
      }
    });
  };

  const getDisplayPaymentStatus = (status) => {
    if (status === 'PAID') return 'Verified';
    if (status === 'FAILED') return 'Declined';
    if (status === 'PENDING' || status === 'VERIFYING') return 'Pending';
    return status;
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
                <th className="p-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784] font-medium w-48">Status / Actions</th>
              </tr>
            </thead>
            <tbody>
              {optimisticOrders.map(order => {
                const needsPaymentVerification = order.paymentMethod === 'BANK_TRANSFER' && ['PENDING', 'VERIFYING'].includes(order.paymentStatus);
                
                return (
                  <tr key={order.id} className={`border-b border-[#EAE5DF] last:border-0 hover:bg-[#FDFBF7] transition-all ${isPending ? 'opacity-70' : 'opacity-100'} ${order.status === 'CANCELLED' ? 'bg-[#F9F9F9] opacity-60 grayscale' : ''}`}>
                    <td className="p-4">
                      <p className={`font-serif text-lg mb-1 ${order.status === 'CANCELLED' ? 'text-[#8A8784] line-through' : 'text-[#1A1A1A]'}`}>#{order.id.slice(-6).toUpperCase()}</p>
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
                    <td className="p-4 align-top">
                      <p className="font-sans text-xs text-[#1A1A1A] mb-2">
                        {order.paymentMethod === 'BANK_TRANSFER' ? 'Bank Transfer' : 'COD'}
                      </p>
                      
                      <div className="mb-2">
                        {order.paymentMethod === 'BANK_TRANSFER' && order.paymentProofUrl ? (
                          <div className="flex items-center gap-3">
                            <a 
                              href={order.paymentProofUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="relative group block w-14 h-14 rounded-sm overflow-hidden border border-[#EAE5DF] bg-white shadow-sm flex-shrink-0"
                              title="Click to view full receipt"
                            >
                              <img src={order.paymentProofUrl} className="w-full h-full object-cover" alt="Receipt" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path></svg>
                              </div>
                            </a>
                            <div className="flex flex-col gap-1">
                              <span className="font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] font-medium">Receipt Provided</span>
                              <span className={`font-sans text-[8px] uppercase tracking-widest ${order.status === 'CANCELLED' ? 'text-[#8A8784]' : order.paymentStatus === 'PAID' ? 'text-green-600' : order.paymentStatus === 'FAILED' ? 'text-red-600' : 'text-[#8A8784]'}`}>
                                {order.status === 'CANCELLED' ? 'Cancelled' : order.paymentStatus === 'PAID' ? 'Payment Verified' : order.paymentStatus === 'FAILED' ? 'Payment Declined' : 'Pending Approval'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className={`inline-block px-2 py-0.5 text-[8px] font-sans uppercase tracking-widest rounded-sm ${order.status === 'CANCELLED' ? 'bg-[#F5F5F5] text-[#8A8784] border border-[#EAE5DF]' : order.paymentStatus === 'PAID' ? 'bg-[#F0FFF4] text-[#22543D] border border-[#C6F6D5]' : order.paymentStatus === 'FAILED' ? 'bg-[#FFF5F5] text-[#CC0000] border border-[#FFCCCC]' : 'bg-[#FFFBEB] text-[#D4AF37] border border-[#FDE68A]'}`}>
                            {order.status === 'CANCELLED' ? 'Cancelled' : (order.paymentMethod === 'BANK_TRANSFER' && order.paymentStatus === 'PENDING' ? 'Awaiting Receipt' : getDisplayPaymentStatus(order.paymentStatus))}
                          </span>
                        )}
                      </div>

                      <p className="font-sans text-[10px] text-[#666666] leading-tight mt-3">
                        {order.shippingAddress?.city}, {order.shippingAddress?.country}
                      </p>
                    </td>
                    <td className="p-4 align-top">
                      {needsPaymentVerification ? (
                        <div className="flex flex-col gap-2">
                          <button 
                            onClick={() => setPaymentModal({ isOpen: true, orderId: order.id, action: 'PAID' })}
                            disabled={isPending || !order.paymentProofUrl}
                            className={`w-full py-2 px-2 font-sans text-[9px] uppercase tracking-widest transition-colors rounded-sm cursor-pointer disabled:opacity-50 ${order.paymentProofUrl ? 'bg-[#1A1A1A] text-white hover:bg-[#3A3532]' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                            title={!order.paymentProofUrl ? "Wait for user to upload receipt" : "Approve this payment"}
                          >
                            Approve Payment
                          </button>
                          <button 
                            onClick={() => setPaymentModal({ isOpen: true, orderId: order.id, action: 'FAILED' })}
                            disabled={isPending}
                            className="w-full bg-[#FFF5F5] border border-[#FFE0E0] text-[#CC0000] py-2 px-2 font-sans text-[9px] uppercase tracking-widest hover:bg-[#FFE5E5] transition-colors rounded-sm cursor-pointer disabled:opacity-50"
                          >
                            Reject Payment
                          </button>
                        </div>
                      ) : (
                        <div>
                          <span className="block font-sans text-[8px] uppercase text-[#8A8784] mb-1">Order Status</span>
                          <select 
                            value={order.status}
                            disabled={isPending}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="w-full h-8 border border-[#EAE5DF] bg-white px-2 font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] rounded-sm cursor-pointer disabled:opacity-50"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {optimisticOrders.length === 0 && (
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

      {/* Confirmation Modal */}
      {paymentModal.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 max-w-sm w-full mx-4 shadow-xl border border-[#EAE5DF]">
            <h3 className="font-serif text-xl text-[#1A1A1A] mb-4">Confirm Payment {paymentModal.action === 'PAID' ? 'Approval' : 'Rejection'}</h3>
            <p className="font-sans text-xs text-[#666666] mb-8 leading-relaxed">
              Are you sure you want to {paymentModal.action === 'PAID' ? 'Approve' : 'Reject'} the payment for this order?
            </p>
            <div className="flex gap-4">
              <button 
                onClick={handlePaymentVerification}
                className={`flex-1 text-white px-4 py-3 font-sans text-[10px] uppercase tracking-widest transition-colors cursor-pointer ${paymentModal.action === 'PAID' ? 'bg-[#1A1A1A] hover:bg-[#3A3532]' : 'bg-[#CC0000] hover:bg-[#AA0000]'}`}
              >
                Yes, {paymentModal.action === 'PAID' ? 'Approve' : 'Reject'}
              </button>
              <button 
                onClick={() => setPaymentModal({ isOpen: false, orderId: null, action: null })}
                className="flex-1 border border-[#EAE5DF] px-4 py-3 font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
