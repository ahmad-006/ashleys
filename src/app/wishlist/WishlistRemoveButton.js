"use client";

import { useTransition } from "react";
import { toggleWishlist } from "@/app/actions/wishlist";
import { toast } from "sonner";

export default function WishlistRemoveButton({ productId, onRemove }) {
  const [isPending, startTransition] = useTransition();

  const handleRemove = () => {
    if (onRemove) onRemove();
    
    startTransition(async () => {
      const res = await toggleWishlist(productId);
      if (res?.error) {
        toast.error(res.error);
      }
    });
  };

  return (
    <button 
      onClick={handleRemove}
      disabled={isPending}
      aria-label="Remove from catalogue wishlist"
      className="w-9 h-9 bg-[#F7F3EC]/95 border border-[#DDD5C5] flex items-center justify-center text-[#16130F] hover:bg-[#A8231B] hover:text-[#F7F3EC] hover:border-[#A8231B] transition-colors disabled:opacity-50 shadow-xs"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );
}
