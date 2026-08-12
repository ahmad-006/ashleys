"use client";

import { useOptimistic } from "react";
import Link from "next/link";
import WishlistRemoveButton from "./WishlistRemoveButton";

export default function WishlistGrid({ initialItems }) {
  const [optimisticItems, removeOptimisticItem] = useOptimistic(
    initialItems,
    (state, productIdToRemove) => state.filter(item => item.product.id !== productIdToRemove)
  );

  return (
    <>
      <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="font-serif text-4xl text-[#1A1A1A] mb-4">My Wishlist</h1>
        <p className="font-sans text-sm text-[#666666] tracking-wide">
          {optimisticItems.length} {optimisticItems.length === 1 ? 'Item' : 'Items'} Saved
        </p>
      </div>

      {optimisticItems.length === 0 ? (
        <div className="text-center bg-white p-16 border border-[#EAE5DF] max-w-2xl mx-auto animate-in fade-in duration-700">
          <svg className="w-12 h-12 mx-auto text-[#EAE5DF] mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h2 className="font-serif text-2xl text-[#1A1A1A] mb-4">Your wishlist is empty</h2>
          <p className="font-sans text-sm text-[#666666] mb-8">Save items you love to revisit them later.</p>
          <Link 
            href="/collections" 
            className="inline-block bg-[#1A1A1A] text-white px-8 py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {optimisticItems.map((item) => (
            <div key={item.id} className="group relative bg-white border border-[#EAE5DF] flex flex-col h-full animate-in fade-in duration-500">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#F5F5F5]">
                {item.product.imageUrl ? (
                  <img 
                    src={item.product.imageUrl} 
                    alt={item.product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#8A8784] font-sans text-xs uppercase tracking-widest">
                    No Image
                  </div>
                )}
                
                {/* Remove Button Overlay */}
                <div className="absolute top-4 right-4 z-10">
                  <WishlistRemoveButton productId={item.product.id} onRemove={() => removeOptimisticItem(item.product.id)} />
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-grow">
                <div className="mb-4 flex-grow">
                  <Link href={`/product/${item.product.slug}`} className="block font-sans text-sm text-[#1A1A1A] mb-2 hover:text-[#8A8784] transition-colors">
                    {item.product.name}
                  </Link>
                  <p className="font-sans text-xs text-[#1A1A1A]">
                    Rs. {item.product.price.toLocaleString()}
                  </p>
                </div>
                
                <Link 
                  href={`/product/${item.product.slug}`}
                  className="w-full block border border-[#1A1A1A] text-[#1A1A1A] py-3 font-sans text-[10px] uppercase tracking-widest text-center hover:bg-[#1A1A1A] hover:text-white transition-colors"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
