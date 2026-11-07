"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import CatalogueCard from "@/components/products/CatalogueCard";
import { useWishlistStore } from "@/store/useWishlistStore";

export default function WishlistGrid({ initialItems = [], isGuest = false }) {
  const [mounted, setMounted] = useState(false);
  const clientItems = useWishlistStore((state) => state.items);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine items to display
  // Prioritize server initialItems if present, otherwise fallback to local client store
  const displayItems =
    initialItems && initialItems.length > 0
      ? initialItems.map((item) => item.product || item)
      : mounted
      ? clientItems.filter((i) => i && typeof i === "object" && i.id)
      : [];

  return (
    <>
      {/* Editorial Header */}
      <div className="text-center mb-10 sm:mb-14">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold block mb-2">
          Private Portfolio · Collector's Archive
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#16130F] font-normal tracking-tight mb-3">
          Saved Catalogue Lots
        </h1>
        <p className="font-sans text-xs sm:text-sm text-[#4F4A42] font-light max-w-[48ch] mx-auto">
          {displayItems.length}{" "}
          {displayItems.length === 1 ? "archival lot" : "archival lots"} reserved
          for your private curation.
        </p>

        {isGuest && (
          <div className="mt-4 inline-flex items-center gap-2 bg-[#EFE9DE] border border-[#DDD5C5] px-4 py-2 text-xs font-sans text-[#675F54]">
            <span>Guest session active.</span>
            <Link
              href="/login"
              className="text-[#16130F] font-semibold underline hover:text-[#7F5F33]"
            >
              Sign In
            </Link>
            <span>to sync your portfolio across devices.</span>
          </div>
        )}
      </div>

      {displayItems.length === 0 ? (
        <div className="text-center bg-[#EFE9DE] p-12 sm:p-16 border border-[#DDD5C5] max-w-2xl mx-auto">
          <div className="w-14 h-14 mx-auto border border-[#DDD5C5] bg-[#F7F3EC] flex items-center justify-center mb-5">
            <svg
              className="w-6 h-6 text-[#7F5F33]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </div>
          <h2 className="font-serif text-2xl text-[#16130F] font-normal mb-2">
            Your catalogue archive is empty
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#4F4A42] font-light mb-8 max-w-[36ch] mx-auto">
            Reserve pieces from current drops to inspect or purchase at your
            convenience.
          </p>
          <Link
            href="/all-products"
            className="inline-flex items-center justify-center bg-[#16130F] text-[#F7F3EC] h-[52px] px-8 font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4F4A42] transition-colors"
          >
            Explore The Catalogue →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {displayItems.map((prod, idx) => (
            <CatalogueCard
              key={prod.id || idx}
              product={prod}
              lotNumber={idx + 1}
              priority={idx < 4}
            />
          ))}
        </div>
      )}
    </>
  );
}
