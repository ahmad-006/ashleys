"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import { useQuickView } from "@/context/QuickViewContext";
import { useCartStore } from "@/store/useCartStore";
import PriceBlock from "@/components/ui/PriceBlock";
import StockMeter from "@/components/ui/StockMeter";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import Badge from "@/components/ui/Badge";

/**
 * QuickViewModal
 * Luxury inspection modal adhering to "The Catalogue" design system.
 * Features:
 * - 4:5 portrait master plate with inward DoubleRuleFrame
 * - High-resolution alternate view thumbnail selector
 * - Museum lot provenance and brand attribution
 * - Single-source PriceBlock with compare-at verification
 * - Low-stock ticket meter when units <= 10
 * - Specification / variant buttons with instant price recalculation
 * - Stepper quantity counter
 * - 52px live-price Add to Bag CTA with cart drawer opening
 * - Direct link to complete PDP dossier
 */
export default function QuickViewModal() {
  const { isOpen, product, closeQuickView } = useQuickView();
  const [isRendered, setIsRendered] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(null);
  const addItem = useCartStore((state) => state.addItem);

  // Initialize or reset state on product load
  useEffect(() => {
    if (product) {
      setQuantity(1);
      const fallbackImg = "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80";
      const primaryImg =
        product.imageUrl && !product.imageUrl.includes("picsum.photos") && product.imageUrl !== "/logo.png"
          ? product.imageUrl
          : product.images && product.images.length > 0 && !product.images[0].includes("picsum.photos") && product.images[0] !== "/logo.png"
          ? product.images[0]
          : fallbackImg;

      if (product.variants && product.variants.length > 0) {
        const defaultVar = product.variants[0];
        setSelectedVariant(defaultVar);
        const varImg =
          defaultVar.imageUrl && !defaultVar.imageUrl.includes("picsum.photos") && defaultVar.imageUrl !== "/logo.png"
            ? defaultVar.imageUrl
            : primaryImg;
        setActiveImage(varImg);
      } else {
        setSelectedVariant(null);
        setActiveImage(primaryImg);
      }
    }
  }, [product]);

  // Handle escape key and body scroll lock
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeQuickView();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, closeQuickView]);

  // Delay unmounting for clean transition
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    } else {
      const timer = setTimeout(() => setIsRendered(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Consolidate valid photography
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const pool = [];
    if (product.imageUrl) pool.push(product.imageUrl);
    if (Array.isArray(product.images)) {
      product.images.forEach((img) => {
        if (img && !pool.includes(img)) pool.push(img);
      });
    }
    if (Array.isArray(product.variants)) {
      product.variants.forEach((v) => {
        if (v.imageUrl && !pool.includes(v.imageUrl)) pool.push(v.imageUrl);
      });
    }

    const filtered = pool.filter(
      (img) => img && typeof img === "string" && !img.includes("picsum.photos") && img !== "/logo.png"
    );

    return filtered.length > 0
      ? filtered
      : ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80"];
  }, [product]);

  if (!isRendered || !product) return null;

  const currentPrice = selectedVariant?.price || product.price || 0;
  const currentCompareAtPrice = selectedVariant?.compareAtPrice || product.compareAtPrice || null;
  const currentInventory = selectedVariant?.inventoryCount !== undefined
    ? selectedVariant.inventoryCount
    : (product.inventoryCount ?? 10);

  const isSoldOut = currentInventory <= 0;
  const isLowStock = !isSoldOut && currentInventory <= 10;
  const hasDiscount = currentCompareAtPrice && currentCompareAtPrice > currentPrice;
  const discountPercent = hasDiscount
    ? Math.round(((currentCompareAtPrice - currentPrice) / currentCompareAtPrice) * 100)
    : 0;

  const lotDisplay = product.lotNumber !== undefined
    ? `No. ${String(product.lotNumber).padStart(3, "0")}`
    : `No. ${product.id ? String(product.id).slice(0, 3).toUpperCase() : "001"}`;

  const materialProvenance =
    product.materialProvenance ||
    product.material ||
    product.materials ||
    (product.brand ? `${product.brand} · Hand Finished` : "Archival Lot · Verified Craft");

  const handleVariantSelect = (variant) => {
    setSelectedVariant(variant);
    if (
      variant.imageUrl &&
      !variant.imageUrl.includes("picsum.photos") &&
      variant.imageUrl !== "/logo.png"
    ) {
      setActiveImage(variant.imageUrl);
    }
  };

  const handleAddToBag = () => {
    if (isSoldOut) {
      toast.info("This piece has sold out. Join the Drop List for restocks.");
      return;
    }

    addItem({
      product,
      variant: selectedVariant,
      quantity,
    });

    closeQuickView();

    toast.success(`${product.name} added to your bag.`, {
      action: {
        label: "View Bag",
        onClick: () => useCartStore.getState().setCartOpen(true),
      },
    });

    useCartStore.getState().setCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
    >
      {/* Editorial Ink Backdrop Scrim */}
      <div
        className={`absolute inset-0 bg-[#16130F]/75 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeQuickView}
      />

      {/* Modal Card Structure */}
      <div
        className={`relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#F7F3EC] border border-[#DDD5C5] shadow-2xl flex flex-col md:flex-row transition-all duration-300 transform ${
          isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4"
        }`}
      >
        {/* Close Button: 40x40px Sharp Box */}
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-30 w-10 h-10 flex items-center justify-center text-[#16130F] bg-[#F7F3EC] hover:bg-[#16130F] hover:text-[#F7F3EC] border border-[#DDD5C5] transition-colors shadow-2xs cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* LEFT COLUMN: 4:5 Master Gallery Plate with DoubleRuleFrame */}
        <div className="w-full md:w-[48%] bg-[#EFE9DE] p-5 sm:p-6 border-b md:border-b-0 md:border-r border-[#DDD5C5] flex flex-col items-center justify-center shrink-0">
          <div className="relative w-full max-w-[340px]">
            <DoubleRuleFrame offset={6}>
              <div className="relative aspect-[4/5] w-full bg-[#EFE9DE] overflow-hidden">
                {activeImage ? (
                  <Image
                    src={activeImage}
                    alt={product.name}
                    fill
                    sizes="(min-width: 768px) 380px, 90vw"
                    priority
                    className="object-contain p-4 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-[#E6DFD0]" />
                )}

                {/* Lot Chip & Badge Overlays */}
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#675F54] bg-[#F7F3EC]/95 px-2 py-0.5 border border-[#DDD5C5] shadow-2xs">
                    {lotDisplay}
                  </span>
                  {isSoldOut ? (
                    <Badge type="sold_out" />
                  ) : hasDiscount ? (
                    <Badge type="sale" discountPercent={discountPercent} />
                  ) : null}
                </div>
              </div>
            </DoubleRuleFrame>

            {/* Thumbnail Navigation Row */}
            {galleryImages.length > 1 && (
              <div className="flex gap-2 mt-3.5 overflow-x-auto pb-1 custom-scrollbar justify-center">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    aria-label={`View image ${idx + 1}`}
                    className={`relative w-12 aspect-[4/5] bg-[#EFE9DE] border transition-all ${
                      activeImage === img
                        ? "border-[#16130F] ring-1 ring-[#16130F] opacity-100"
                        : "border-[#DDD5C5] opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="48px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Editorial Product Dossier */}
        <div className="w-full md:w-[52%] p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div>
            {/* Museum Provenance Eyebrow */}
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#7F5F33] font-semibold">
                Archival Lot Inspection
              </span>
              <span className="text-[#DDD5C5]">/</span>
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#675F54]">
                {product.brand || "Atelier Guild"}
              </span>
            </div>

            {/* Product Title */}
            <h2 className="font-serif text-2xl sm:text-3xl text-[#16130F] font-normal tracking-tight leading-tight mb-2">
              {product.name}
            </h2>

            {/* Material Provenance Line */}
            <p className="text-xs font-sans text-[#7F5F33] font-medium tracking-wide mb-3">
              {materialProvenance}
            </p>

            {/* Single-Source Price Block */}
            <div className="mb-4">
              <PriceBlock
                price={currentPrice}
                compareAtPrice={currentCompareAtPrice}
                size="lg"
              />
            </div>

            {/* Low-Stock Meter */}
            {isLowStock && (
              <div className="mb-4 p-2.5 bg-[#EFE9DE] border border-[#DDD5C5]">
                <StockMeter remaining={currentInventory} total={10} showProgress={true} />
              </div>
            )}

            {/* Product Description Excerpt */}
            {product.description && (
              <p className="font-sans font-light text-[#4F4A42] text-xs sm:text-sm leading-relaxed mb-5 line-clamp-3">
                {product.description}
              </p>
            )}

            {/* Variant Specification Buttons */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#16130F] font-semibold">
                    Select Specification
                  </span>
                  {selectedVariant && (
                    <span className="font-mono text-[11px] text-[#675F54]">
                      {[selectedVariant.option1Value, selectedVariant.option2Value, selectedVariant.option3Value]
                        .filter(Boolean)
                        .join(" / ")}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const label =
                      [v.option1Value, v.option2Value, v.option3Value].filter(Boolean).join(" / ") || v.sku;
                    const isSelected = selectedVariant?.id === v.id;
                    const varSoldOut = v.inventoryCount !== undefined && v.inventoryCount <= 0;

                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleVariantSelect(v)}
                        disabled={varSoldOut}
                        className={`h-10 px-3.5 text-xs font-mono tracking-wider uppercase transition-all duration-150 border cursor-pointer ${
                          isSelected
                            ? "border-[#16130F] bg-[#16130F] text-[#F7F3EC] shadow-2xs"
                            : varSoldOut
                            ? "border-[#DDD5C5] bg-[#EFE9DE] text-[#675F54]/50 line-through cursor-not-allowed"
                            : "border-[#DDD5C5] bg-white text-[#16130F] hover:border-[#16130F]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper */}
            {!isSoldOut && (
              <div className="flex items-center gap-3 mb-6">
                <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#16130F] font-semibold">
                  Quantity
                </span>
                <div className="flex items-center border border-[#DDD5C5] bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="w-9 h-9 flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-mono text-xs font-semibold text-[#16130F]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(currentInventory, q + 1))}
                    disabled={quantity >= currentInventory}
                    className="w-9 h-9 flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col gap-2.5 pt-4 border-t border-[#DDD5C5] mt-auto">
            <button
              type="button"
              onClick={handleAddToBag}
              disabled={isSoldOut}
              className={`w-full h-[52px] font-sans text-xs uppercase tracking-[0.16em] font-semibold transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer ${
                isSoldOut
                  ? "bg-[#DDD5C5] text-[#675F54] cursor-not-allowed"
                  : "bg-[#16130F] text-[#F7F3EC] hover:bg-[#B08D4F] hover:text-[#16130F]"
              }`}
            >
              {isSoldOut ? (
                "Sold Out"
              ) : (
                <>
                  <span>Add to Bag</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    Rs. {(currentPrice * quantity).toLocaleString("en-PK")}
                  </span>
                </>
              )}
            </button>

            <Link
              href={`/product/${product.slug}`}
              onClick={closeQuickView}
              className="w-full h-11 flex items-center justify-center border border-[#16130F] text-[#16130F] font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#EFE9DE] transition-colors"
            >
              Examine Full Catalogue Lot →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
