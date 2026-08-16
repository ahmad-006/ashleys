"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import { processCheckout } from '@/app/actions/checkout';
import { toast } from 'sonner';
import { Playfair_Display } from 'next/font/google';

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export default function CheckoutClient({ cart, user, addresses = [] }) {
  const router = useRouter();
  const clearCart = useCartStore(state => state.clearCart);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || null);
  const [formData, setFormData] = useState({
    street: addresses[0]?.street || '',
    city: addresses[0]?.city || '',
    state: addresses[0]?.state || '',
    postalCode: addresses[0]?.postalCode || ''
  });

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const totalWeight = cart.items.reduce((sum, item) => {
    const itemWeight = item.variant?.weight ?? item.product.weight ?? 0;
    return sum + (itemWeight * item.quantity);
  }, 0);

  let shipping = 250; // Base rate for up to 1kg
  if (totalWeight > 1) {
    shipping += Math.ceil(totalWeight - 1) * 100; // 100 Rs per additional kg
  }

  const total = subtotal + shipping;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSelectedAddressId(null); // Deselect if they start typing manually
  };

  const handleSelectAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setFormData({
      street: addr.street,
      city: addr.city,
      state: addr.state || '',
      postalCode: addr.postalCode
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user.emailVerified) {
      toast.error("Please verify your email from your dashboard before checking out.");
      router.push("/account");
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => data.append(key, value));
      data.append('paymentMethod', paymentMethod);

      const result = await processCheckout(data);
      
      if (result.success) {
        clearCart(); // Clears Zustand and triggers CartSync to clear DB (though DB is already cleared)
        toast.success("Order placed successfully!");
        router.push(`/checkout/success?orderId=${result.orderId}`);
      } else {
        throw new Error(result.error || "Failed to place order.");
      }
    } catch (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FDFBF7] py-12 md:py-20 px-6">
      <div className="max-w-[1200px] mx-auto flex flex-col-reverse lg:flex-row gap-12 lg:gap-24">
        
        {/* Left Side - Checkout Form */}
        <div className="flex-1 w-full">
          <div className="mb-10">
            <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#8A8784] mb-3 block">Secure Checkout</span>
            <h1 className={`font-serif text-4xl md:text-5xl text-[#1A1A1A] ${playfair.className}`}>Shipping & Payment</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            
            {/* Contact Info (Readonly) */}
            <section>
              <h2 className="font-serif text-xl text-[#1A1A1A] border-b border-[#EAE5DF] pb-3 mb-6">Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Name</label>
                  <input type="text" disabled value={user.name || ''} className="w-full h-12 border border-[#EAE5DF] bg-[#F4F0E8] px-4 font-sans text-sm text-[#666666] cursor-not-allowed rounded-sm" />
                </div>
                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Email</label>
                  <input type="email" disabled value={user.email || ''} className="w-full h-12 border border-[#EAE5DF] bg-[#F4F0E8] px-4 font-sans text-sm text-[#666666] cursor-not-allowed rounded-sm" />
                </div>
              </div>
            </section>

            {/* Saved Addresses */}
            {addresses.length > 0 && (
              <section>
                <h2 className="font-serif text-xl text-[#1A1A1A] border-b border-[#EAE5DF] pb-3 mb-6">Saved Addresses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div 
                      key={addr.id}
                      onClick={() => handleSelectAddress(addr)}
                      className={`border p-4 cursor-pointer transition-colors rounded-sm ${selectedAddressId === addr.id ? 'border-[#1A1A1A] bg-[#F4F0E8]' : 'border-[#EAE5DF] bg-white hover:border-[#1A1A1A]'}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-4 h-4 rounded-full border flex-shrink-0 mt-0.5 ${selectedAddressId === addr.id ? 'border-[4px] border-[#1A1A1A] bg-white' : 'border-[#EAE5DF] bg-white'}`}></div>
                        <div>
                          <p className="font-sans text-sm text-[#1A1A1A] font-medium mb-1">{addr.street}</p>
                          <p className="font-sans text-xs text-[#666666]">{addr.city}, {addr.state} {addr.postalCode}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Shipping Address */}
            <section>
              <h2 className="font-serif text-xl text-[#1A1A1A] border-b border-[#EAE5DF] pb-3 mb-6">Shipping Address</h2>
              <div className="space-y-5">
                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">Street Address *</label>
                  <input required type="text" name="street" value={formData.street} onChange={handleChange} className="w-full h-12 border border-[#EAE5DF] bg-white px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors rounded-sm" placeholder="House no, Building, Street, Area" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="md:col-span-1">
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">City *</label>
                    <input required type="text" name="city" value={formData.city} onChange={handleChange} className="w-full h-12 border border-[#EAE5DF] bg-white px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors rounded-sm" placeholder="Lahore" />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">State/Province *</label>
                    <input required type="text" name="state" value={formData.state} onChange={handleChange} className="w-full h-12 border border-[#EAE5DF] bg-white px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors rounded-sm" placeholder="Punjab" />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">Postal Code *</label>
                    <input required type="text" name="postalCode" value={formData.postalCode} onChange={handleChange} className="w-full h-12 border border-[#EAE5DF] bg-white px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors rounded-sm" placeholder="54000" />
                  </div>
                </div>
                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mb-2">Country</label>
                  <input type="text" disabled value="Pakistan" className="w-full h-12 border border-[#EAE5DF] bg-[#F4F0E8] px-4 font-sans text-sm text-[#666666] cursor-not-allowed rounded-sm" />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section>
              <h2 className="font-serif text-xl text-[#1A1A1A] border-b border-[#EAE5DF] pb-3 mb-6">Payment</h2>
              <div className="space-y-4">
                
                {/* Bank Transfer Option */}
                <div 
                  onClick={() => setPaymentMethod('BANK_TRANSFER')}
                  className={`border p-4 flex flex-col gap-4 rounded-sm cursor-pointer transition-colors ${paymentMethod === 'BANK_TRANSFER' ? 'border-[#1A1A1A] bg-[#F4F0E8]' : 'border-[#EAE5DF] bg-[#FDFBF7] hover:border-[#1A1A1A]'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full border flex-shrink-0 ${paymentMethod === 'BANK_TRANSFER' ? 'border-[4px] border-[#1A1A1A] bg-white' : 'border-[#EAE5DF] bg-white'}`}></div>
                      <span className="font-sans font-medium text-sm text-[#1A1A1A]">Direct Bank Transfer</span>
                    </div>
                    <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                  </div>
                  
                  <div className={`pl-7 overflow-hidden transition-all duration-300 ${paymentMethod === 'BANK_TRANSFER' ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <p className="font-sans text-xs text-[#666666] leading-relaxed max-w-sm">
                      Transfer the total amount directly to our bank account. You will receive our bank details and instructions to upload your payment receipt on the next screen.
                    </p>
                  </div>
                </div>

                {/* COD Option */}
                <div 
                  onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  className={`border p-4 flex items-center justify-between rounded-sm cursor-pointer transition-colors ${paymentMethod === 'CASH_ON_DELIVERY' ? 'border-[#1A1A1A] bg-[#F4F0E8]' : 'border-[#EAE5DF] bg-[#FDFBF7] hover:border-[#1A1A1A]'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border flex-shrink-0 ${paymentMethod === 'CASH_ON_DELIVERY' ? 'border-[4px] border-[#1A1A1A] bg-white' : 'border-[#EAE5DF] bg-white'}`}></div>
                    <span className="font-sans font-medium text-sm text-[#1A1A1A]">Cash on Delivery (COD)</span>
                  </div>
                  <svg className="w-6 h-6 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </div>

              </div>
            </section>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full h-16 bg-[#1A1A1A] text-white font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#3A3532] transition-colors disabled:opacity-50 flex items-center justify-center rounded-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                "Complete Order"
              )}
            </button>
          </form>
        </div>

        {/* Right Side - Order Summary */}
        <div className="w-full lg:w-[450px] flex-shrink-0">
          <div className="bg-white border border-[#EAE5DF] rounded-sm p-6 md:p-8 sticky top-24">
            <h2 className="font-serif text-2xl text-[#1A1A1A] mb-8">Order Summary</h2>
            
            <div className="space-y-6 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2 mb-8">
              {cart.items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-24 bg-[#F4F0E8] rounded-sm overflow-hidden flex-shrink-0">
                    <img src={item.variant?.imageUrl || item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover mix-blend-multiply" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h4 className="font-sans text-sm text-[#1A1A1A] line-clamp-2 mb-1">{item.product.name}</h4>
                    {item.variant && (
                      <p className="font-sans text-xs text-[#8A8784] mt-1">
                        {[item.variant.option1Value, item.variant.option2Value, item.variant.option3Value].filter(Boolean).join(" | ")}
                      </p>
                    )}
                    <div className="flex justify-between items-center mt-auto">
                      <span className="font-sans text-xs text-[#666666]">Qty: {item.quantity}</span>
                      <span className="font-sans font-medium text-sm text-[#1A1A1A]">Rs. {item.price.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EAE5DF] pt-6 space-y-4 mb-6">
              <div className="flex justify-between items-center font-sans text-sm text-[#666666]">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center font-sans text-sm text-[#666666]">
                <span>Shipping {totalWeight > 0 ? `(${totalWeight}kg)` : '(Standard)'}</span>
                <span>Rs. {shipping.toLocaleString()}</span>
              </div>
            </div>

            <div className="border-t border-[#EAE5DF] pt-6 flex justify-between items-center">
              <span className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A]">Total</span>
              <span className="font-serif text-2xl text-[#1A1A1A]">Rs. {total.toLocaleString()}</span>
            </div>
            
          </div>
        </div>

      </div>
    </div>
  );
}
