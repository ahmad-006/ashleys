"use client";

import { useTransition, useOptimistic, useState } from "react";
import { toggleWishlist } from "@/app/actions/wishlist";
import { useRouter } from "next/navigation";

export default function WishlistToggleButton({ 
  productId, 
  initialIsWishlisted, 
  buttonClassName = "w-10 h-10 bg-white flex items-center justify-center rounded-full shadow-sm hover:scale-105 transition-all disabled:opacity-70 group",
  iconClassName = "w-4 h-4"
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  
  // Use local state if initialIsWishlisted is undefined (e.g. from a component that doesn't know)
  const [isWishlisted, setIsWishlisted] = useState(initialIsWishlisted || false);
  const [optimisticIsWishlisted, setOptimisticIsWishlisted] = useOptimistic(
    isWishlisted,
    (state, newState) => newState
  );

  const handleToggle = (e) => {
    e.preventDefault(); // Prevent triggering parent Links
    e.stopPropagation();

    startTransition(async () => {
      setOptimisticIsWishlisted(!optimisticIsWishlisted);
      const res = await toggleWishlist(productId);
      
      if (res?.error) {
        if (res.redirect) {
          router.push(res.redirect);
        }
        // Rollback state if it fails and doesn't redirect
      } else {
        setIsWishlisted(res.added);
      }
    });
  };

  return (
    <button 
      onClick={handleToggle}
      disabled={isPending}
      aria-label={optimisticIsWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={buttonClassName}
    >
      <svg 
        className={`${iconClassName} transition-colors ${optimisticIsWishlisted ? 'text-[#CC0000] fill-current' : 'text-[#1A1A1A] group-hover:text-[#CC0000]'}`} 
        fill={optimisticIsWishlisted ? "currentColor" : "none"} 
        stroke="currentColor" 
        strokeWidth="1.2"
        strokeLinecap="round" 
        strokeLinejoin="round"
        viewBox="0 0 24 24"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
