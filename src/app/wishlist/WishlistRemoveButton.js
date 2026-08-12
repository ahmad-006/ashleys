"use client";

import { useTransition } from "react";
import { toggleWishlist } from "@/app/actions/wishlist";
import { useRouter } from "next/navigation";

export default function WishlistRemoveButton({ productId, onRemove }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleRemove = () => {
    if (onRemove) onRemove();
    
    startTransition(async () => {
      const res = await toggleWishlist(productId);
      if (res?.error) {
        if (res.redirect) {
          router.push(res.redirect);
        } else {
          alert(res.error);
        }
      }
    });
  };

  return (
    <button 
      onClick={handleRemove}
      disabled={isPending}
      aria-label="Remove from wishlist"
      className="w-8 h-8 bg-white flex items-center justify-center rounded-full shadow-sm hover:scale-110 hover:bg-[#FDFBF7] transition-all disabled:opacity-50 disabled:hover:scale-100"
    >
      <svg className="w-4 h-4 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );
}
