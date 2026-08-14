"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import Link from 'next/link';

export default function CartDrawer() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const { isOpen, setCartOpen, items, updateQuantity, removeItem } = useCartStore();

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Calculate subtotal safely
  const getPrice = (item) => {
    let p = item.variant?.rawPrice || item.variant?.price || item.product?.rawPrice || item.product?.price || 0;
    if (typeof p === 'string') {
       // Strip everything EXCEPT digits to prevent weird locale decimal bugs
       const digits = p.replace(/[^0-9]/g, '');
       p = Number(digits);
    }
    return Number(p) || 0;
  };

  const subtotal = items.reduce((acc, item) => {
    return acc + (getPrice(item) * (item.quantity || 1));
  }, 0);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] transition-opacity"
          onClick={() => setCartOpen(false)}
        />
      )}

      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] bg-[#FDFBF7] shadow-2xl z-[101] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex justify-between items-center p-6 border-b border-[#EAE5DF]">
          <h2 className="font-serif text-2xl text-[#1A1A1A]">
            Your Cart ({items.reduce((acc, item) => acc + item.quantity, 0)})
          </h2>
          <button onClick={() => setCartOpen(false)} className="text-[#8A8784] hover:text-[#1A1A1A] transition-colors cursor-pointer">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center h-full">
              <p className="font-sans text-sm text-[#666666] mb-6">Your cart is empty.</p>
              <button onClick={() => setCartOpen(false)} className="bg-[#1A1A1A] text-white px-8 py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors">
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.cartItemId} className="flex gap-4 border-b border-[#EAE5DF] pb-6 last:border-0 last:pb-0">
                <div className="w-24 h-32 bg-[#F5F5F5] overflow-hidden flex-shrink-0 relative">
                  <img src={item.variant?.imageUrl || item.product.imageUrl} alt={item.product.name} className="absolute inset-0 w-full h-full object-cover mix-blend-multiply" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-sans text-sm text-[#1A1A1A] line-clamp-2 pr-4">{item.product.name}</h4>
                      <button onClick={() => removeItem(item.cartItemId)} className="text-[#8A8784] hover:text-[#CC0000] transition-colors shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                    {item.variant && (
                      <p className="font-sans text-xs text-[#8A8784] mt-1">
                        {[item.variant.option1Value, item.variant.option2Value, item.variant.option3Value].filter(Boolean).join(" | ")}
                      </p>
                    )}
                    <p className="font-sans font-medium text-sm text-[#1A1A1A]">
                      Rs. {getPrice(item).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-[#EAE5DF] h-[32px]">
                      <button 
                        className="w-8 h-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] transition-colors"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      >-</button>
                      <span className="w-8 text-center font-sans text-xs">{item.quantity}</span>
                      <button 
                        className="w-8 h-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] transition-colors"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t border-[#EAE5DF] bg-white">
            <div className="flex justify-between items-center mb-3">
              <span className="font-sans text-[11px] uppercase tracking-widest text-[#1A1A1A]">Subtotal</span>
              <span className="font-serif text-xl text-[#1A1A1A]">Rs. {subtotal.toLocaleString()}</span>
            </div>
            <p className="font-sans text-[9px] text-[#8A8784] uppercase tracking-widest mb-4">Shipping & taxes calculated at checkout</p>
            <button 
              disabled={isCheckoutLoading}
              onClick={async () => {
                setIsCheckoutLoading(true);
                try {
                  const { syncCartToDb } = await import('@/app/actions/cart');
                  await syncCartToDb(items);
                  setCartOpen(false);
                  router.push('/checkout');
                } finally {
                  setIsCheckoutLoading(false);
                }
              }}
              className="block w-full bg-[#1A1A1A] text-white py-3 text-center font-sans text-[11px] uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isCheckoutLoading ? "Loading..." : "Proceed to Checkout"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
