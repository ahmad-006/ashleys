"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/useCartStore';
import Link from 'next/link';
import Image from 'next/image';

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
       const digits = p.replace(/[^0-9]/g, '');
       p = Number(digits);
    }
    return Number(p) || 0;
  };

  const totalCount = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const subtotal = items.reduce((acc, item) => {
    return acc + (getPrice(item) * (item.quantity || 1));
  }, 0);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[#16130F]/60 backdrop-blur-xs z-[100] transition-opacity"
          onClick={() => setCartOpen(false)}
        />
      )}

      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-[460px] bg-[#F7F3EC] shadow-2xl z-[101] transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex justify-between items-center p-6 border-b border-[#DDD5C5]">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#7F5F33] font-semibold block mb-0.5">
              Private Client Bag
            </span>
            <h2 className="font-serif text-2xl text-[#16130F]">
              Your Selection ({totalCount})
            </h2>
          </div>
          <button 
            onClick={() => setCartOpen(false)} 
            aria-label="Close cart"
            className="w-9 h-9 flex items-center justify-center border border-[#DDD5C5] text-[#16130F] hover:bg-[#EFE9DE] transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center h-full py-12">
              <div className="w-16 h-16 border border-[#DDD5C5] flex items-center justify-center mb-4 bg-[#EFE9DE]">
                <svg className="w-6 h-6 text-[#7F5F33]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <p className="font-serif text-xl text-[#16130F] mb-2">Your catalogue bag is empty.</p>
              <p className="font-sans text-xs text-[#675F54] mb-8 max-w-[28ch]">
                Explore our numbered lots and archival curations to begin your order.
              </p>
              <button 
                onClick={() => setCartOpen(false)} 
                className="bg-[#16130F] text-[#F7F3EC] px-8 py-3.5 font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4F4A42] transition-colors"
              >
                Browse The Catalogue
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.cartItemId} className="flex gap-4 border-b border-[#DDD5C5] pb-6 last:border-0 last:pb-0">
                {/* 4:5 Portrait Thumbnail */}
                <div className="w-20 aspect-[4/5] bg-[#EFE9DE] border border-[#DDD5C5] overflow-hidden flex-shrink-0 relative">
                  <Image 
                    src={item.variant?.imageUrl || item.product.imageUrl || "/logo.png"} 
                    alt={item.product.name} 
                    fill
                    sizes="80px"
                    className="object-cover" 
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-serif text-base text-[#16130F] line-clamp-2 pr-2">
                        {item.product.name}
                      </h4>
                      <button 
                        onClick={() => removeItem(item.cartItemId)} 
                        aria-label="Remove item"
                        className="text-[#675F54] hover:text-[#A8231B] transition-colors shrink-0 p-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                    {item.variant && (
                      <p className="font-mono text-[11px] text-[#675F54] mt-0.5">
                        {[item.variant.option1Value, item.variant.option2Value, item.variant.option3Value].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <p className="font-mono font-semibold text-sm text-[#16130F] mt-1.5 tabular-nums">
                      Rs. {getPrice(item).toLocaleString("en-PK")}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-[#DDD5C5] h-8 bg-white">
                      <button 
                        className="w-8 h-full flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] transition-colors text-sm font-semibold"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >-</button>
                      <span className="w-8 text-center font-mono text-xs tabular-nums text-[#16130F]">{item.quantity}</span>
                      <button 
                        className="w-8 h-full flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] transition-colors text-sm font-semibold"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-[#DDD5C5] bg-[#EFE9DE]">
            <div className="flex justify-between items-baseline mb-2">
              <span className="font-sans text-xs uppercase tracking-wider text-[#675F54]">Subtotal</span>
              <span className="font-serif text-2xl text-[#16130F] tabular-nums font-semibold">
                Rs. {subtotal.toLocaleString("en-PK")}
              </span>
            </div>
            <p className="font-sans text-[11px] text-[#675F54] mb-4">
              Complimentary nationwide courier delivery included on all orders.
            </p>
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
              className="block w-full h-[52px] bg-[#16130F] text-[#F7F3EC] text-center font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4F4A42] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isCheckoutLoading ? "Preparing Order..." : "Proceed to Checkout →"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
