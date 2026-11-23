"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useQuickView } from "@/context/QuickViewContext";
import Badge from "@/components/ui/Badge";
import StockMeter from "@/components/ui/StockMeter";
import PriceBlock from "@/components/ui/PriceBlock";

/**
 * CatalogueCard
 * The signature product card of "The Catalogue" (Spec §6.1).
 * Features:
 * - Lot number (No. 042)
 * - 4:5 portrait image with hover scale & 2nd image crossfade
 * - Stretched link pattern to PDP
 * - Slide-up 44px Quick Add bar on desktop
 * - 44x44px "+" button on mobile
 * - Tabular currency formatting (PKR)
 * - Verified compare-at price with discount chip
 * - Real stock meter when inventory <= 10
 */
export default function CatalogueCard({
  product,
  lotNumber,
  priority = false,
  className = "",
}) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);
  const toggleItem = useWishlistStore((state) => state.toggleItem);
  const { openQuickView } = useQuickView();

  if (!product) return null;

  const lotDisplay =
    lotNumber !== undefined
      ? `No. ${String(lotNumber).padStart(3, "0")}`
      : product.lotNumber
      ? `No. ${String(product.lotNumber).padStart(3, "0")}`
      : `No. ${product.id ? product.id.slice(0, 3).toUpperCase() : "001"}`;

  const hasVariants = product.variants && product.variants.length > 0;
  const isSoldOut = product.inventoryCount <= 0;
  const isLowStock =
    !isSoldOut && product.inventoryCount > 0 && product.inventoryCount <= 10;
  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  // Badge priority (Spec PC-1 Single Stock Rule: Sold out > Sale > New)
  // Low stock is communicated solely via the StockMeter at the card footer, avoiding duplicate badge clutter
  let badgeType = null;
  if (isSoldOut) badgeType = "sold_out";
  else if (hasDiscount && discountPercent >= 10 && discountPercent <= 70)
    badgeType = "sale";
  else if (product.isFeatured) badgeType = "new";

  const isFavorited = isInWishlist(product.id);

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleItem(product);
    if (added) {
      toast.success(`${product.name} saved to your catalogue.`, {
        action: {
          label: "View Wishlist",
          onClick: () => router.push("/wishlist"),
        },
      });
    } else {
      toast("Removed from your catalogue.");
    }
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSoldOut) {
      toast.info("This piece has sold out. Join the Drop List for restocks.");
      return;
    }

    if (hasVariants) {
      // Open Quick View modal so user can choose variants immediately
      openQuickView(product);
      return;
    }

    addItem({
      product,
      variant: null,
      quantity: 1,
    });

    toast.success(`${product.name} added to your bag.`, {
      action: {
        label: "View Bag",
        onClick: () => useCartStore.getState().setCartOpen(true),
      },
    });
  };

  // Ensure real high-resolution craftsmanship photography (never crop /logo.png as a product card)
  const fallbackCardImage = "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80";
  const rawImage = product.imageUrl || (product.images && product.images[0]);
  const primaryImage =
    rawImage && !rawImage.includes("picsum.photos") && rawImage !== "/logo.png"
      ? rawImage
      : fallbackCardImage;

  const rawSecImage = product.images && product.images.length > 1 ? product.images[1] : null;
  const secondaryImage =
    rawSecImage && !rawSecImage.includes("picsum.photos") && rawSecImage !== "/logo.png"
      ? rawSecImage
      : null;

  // Material provenance line (Spec §6.1 & Review feedback: fills title-to-price spacing)
  const materialProvenance =
    product.materialProvenance ||
    product.material ||
    product.materials ||
    (product.brand ? `${product.brand} · Hand Finished` : "Archival Lot · Verified Craft");

  return (
    <article
      className={`group relative flex flex-col bg-[#F7F3EC] select-none ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 4:5 Image Container: strict overflow-hidden */}
      <div className="relative aspect-[4/5] w-full bg-[#EFE9DE] overflow-hidden border border-[#DDD5C5]/80">
        
        {/* Clickable Image Link to PDP */}
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 z-0 block cursor-pointer focus:outline-hidden"
          tabIndex={-1}
          aria-hidden="true"
        >
          {/* Primary Product Image */}
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className={`object-cover object-center transition-all duration-700 ease-out ${
              isSoldOut ? "opacity-70 contrast-90" : "group-hover:scale-105"
            } ${secondaryImage && isHovered ? "opacity-0" : "opacity-100"}`}
          />

          {/* Secondary Image Crossfade (on desktop hover) */}
          {secondaryImage && !isSoldOut && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
              className={`object-cover object-center transition-opacity duration-300 ${
                isHovered ? "opacity-100 scale-105" : "opacity-0"
              }`}
            />
          )}

          {/* Sold-out Ink Overlay */}
          {isSoldOut && (
            <div className="absolute inset-0 bg-[#16130F]/15 pointer-events-none" />
          )}
        </Link>

        {/* Top Header Row Inside Card: Lot Number (strict "No. 042" scheme) + Wishlist Button */}
        <div className="absolute top-0 inset-x-0 p-3 z-20 flex items-center justify-between pointer-events-none">
          {/* Lot Number */}
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[#675F54] group-hover:text-[#16130F] transition-colors bg-[#F7F3EC]/95 px-2 py-0.5 border border-[#DDD5C5]/80 pointer-events-auto shadow-2xs">
            {lotDisplay}
          </span>

          {/* Wishlist Heart Icon (40x40 touch area) */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            aria-label={isFavorited ? "Remove from wishlist" : "Save to wishlist"}
            className="w-9 h-9 flex items-center justify-center bg-[#F7F3EC]/95 hover:bg-white text-[#16130F] border border-[#DDD5C5]/80 transition-all pointer-events-auto shadow-2xs active:scale-95"
          >
            <svg
              className={`w-4 h-4 transition-colors ${
                isFavorited ? "text-[#A8231B] fill-[#A8231B]" : "text-[#16130F]"
              }`}
              viewBox="0 0 24 24"
              fill={isFavorited ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>

        {/* Priority Badge (Placed below top bar) */}
        {badgeType && (
          <div className="absolute top-12 left-3 z-20 pointer-events-none">
            <Badge
              type={badgeType}
              discountPercent={discountPercent}
              remaining={product.inventoryCount}
            />
          </div>
        )}

        {/* Desktop Quick Action Bar (Quick View + Quick Add) */}
        <div className="hidden lg:grid grid-cols-2 absolute bottom-0 inset-x-0 z-30 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 ease-out divide-x divide-[#DDD5C5]">
          {/* Quick View Button */}
          <button
            type="button"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            className="h-11 px-2 text-[11px] font-sans font-semibold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 bg-[#F7F3EC]/95 text-[#16130F] hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors shadow-xs"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
            <span>Quick View</span>
          </button>

          {/* Quick Add Button */}
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={
              isSoldOut
                ? "Sold out"
                : hasVariants
                ? "Select options"
                : "Quick add to bag"
            }
            className={`h-11 px-2 text-[11px] font-sans font-semibold uppercase tracking-[0.12em] flex items-center justify-center transition-colors shadow-xs ${
              isSoldOut
                ? "bg-[#16130F] text-[#F7F3EC]/70 hover:bg-[#33302B]"
                : "bg-[#16130F] text-[#F7F3EC] hover:bg-[#B08D4F] hover:text-[#16130F]"
            }`}
          >
            {isSoldOut
              ? "Notify Me"
              : hasVariants
              ? "Options +"
              : "Quick Add +"}
          </button>
        </div>

        {/* Mobile Quick Action Buttons (Bottom-Right: Quick View + Quick Add) */}
        <div className="lg:hidden absolute bottom-3 right-3 z-30 flex items-center gap-1.5">
          {/* Quick View Button */}
          <button
            type="button"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            className="w-10 h-10 bg-[#F7F3EC]/95 text-[#16130F] hover:bg-white border border-[#DDD5C5]/90 flex items-center justify-center shadow-md active:scale-95 transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
            </svg>
          </button>

          {/* Quick Add Button */}
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={
              isSoldOut
                ? "Notify when available"
                : hasVariants
                ? "Select options"
                : "Add to bag"
            }
            className="w-10 h-10 bg-[#16130F] text-[#F7F3EC] hover:bg-[#B08D4F] hover:text-[#16130F] flex items-center justify-center shadow-md active:scale-95 transition-all"
          >
            {isSoldOut ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            ) : (
              <span className="text-lg leading-none font-light">+</span>
            )}
          </button>
        </div>
      </div>

      {/* Card Information Stack: Tight editorial spacing without dead gap */}
      <div className="pt-3 pb-2 flex flex-col flex-1">
        {/* Product Title (Sentence-case, 2-line clamp, reserved min-height for row alignment - Spec PC-2 / PC-4) */}
        <h3 className="font-sans text-[14px] sm:text-[15px] font-medium text-[#16130F] leading-[1.3] line-clamp-2 min-h-[2.6rem] mb-1">
          <Link
            href={`/product/${product.slug}`}
            className="hover:text-[#7F5F33] focus:outline-hidden"
          >
            <span className="group-hover:border-b group-hover:border-[#16130F] transition-all">
              {product.name}
            </span>
          </Link>
        </h3>

        {/* Material Provenance Line: Eliminates dead space with authentic catalogue metadata */}
        <p className="text-[12px] font-sans text-[#7F5F33] font-medium tracking-wide mb-2 truncate">
          {materialProvenance}
        </p>

        {/* Price Block (Spec G-3: Tabular Single-Source Component) */}
        <div className="mb-2 mt-auto">
          <PriceBlock
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            size="md"
          />
        </div>

        {/* Low Stock Ticket-Stub Meter (Spec PC-1: Single stock rule with 2px progress bar) */}
        {isLowStock && (
          <div className="mt-1 pt-2 border-t border-dashed border-[#DDD5C5]">
            <StockMeter
              remaining={product.inventoryCount}
              total={10}
              showProgress={true}
            />
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * CatalogueCardSkeleton
 * Pixel-perfect loading placeholder matching the CatalogueCard geometry.
 */
export function CatalogueCardSkeleton() {
  return (
    <div className="flex flex-col bg-[#F7F3EC] animate-pulse">
      <div className="aspect-[4/5] w-full bg-[#E6DFD0] border border-[#DDD5C5]" />
      <div className="pt-3 pb-2 flex flex-col flex-1 space-y-2">
        <div className="h-4 w-4/5 bg-[#E6DFD0]" />
        <div className="h-3 w-1/2 bg-[#E6DFD0]" />
        <div className="h-4 w-1/3 bg-[#E6DFD0] mt-2" />
      </div>
    </div>
  );
}
