"use client";

import Image from "next/image";
import { useState, useMemo, useEffect, useTransition, useOptimistic, useRef } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { submitReview, deleteReview } from "@/app/actions/reviews";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import CloudinaryUpload from "@/components/admin/CloudinaryUpload";
import StockMeter from "@/components/ui/StockMeter";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import PlateCaption from "@/components/ui/PlateCaption";
import Badge from "@/components/ui/Badge";

export default function ProductClient({ product }) {
  const { data: session, status } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);
  const toggleItem = useWishlistStore((state) => state.toggleItem);

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("specs");
  const [viewingImage, setViewingImage] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);
  const [touchStartX, setTouchStartX] = useState(0);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainCtaRef = useRef(null);

  const [reviewForm, setReviewForm] = useState({
    rating: product.existingReview?.rating || 5,
    title: product.existingReview?.title || "",
    comment: product.existingReview?.comment || "",
    images: product.existingReview?.images || [],
  });
  const [isPending, startTransition] = useTransition();

  const [optimisticReviews, dispatchOptimisticReviews] = useOptimistic(
    product.reviews || [],
    (state, action) => {
      if (action.type === "ADD_OR_UPDATE") {
        const existingIdx = state.findIndex((r) => r.id === action.payload.id);
        if (existingIdx !== -1) {
          const newState = [...state];
          newState[existingIdx] = { ...newState[existingIdx], ...action.payload };
          return newState;
        } else {
          return [action.payload, ...state];
        }
      }
      if (action.type === "DELETE") {
        return state.filter((r) => r.id !== action.payload);
      }
      return state;
    }
  );

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    startTransition(async () => {
      const optimisticId = product.existingReview?.id || `temp-${Date.now()}`;
      dispatchOptimisticReviews({
        type: "ADD_OR_UPDATE",
        payload: {
          id: optimisticId,
          rating: reviewForm.rating,
          title: reviewForm.title,
          comment: reviewForm.comment,
          images: reviewForm.images,
          user: { name: session?.user?.name || "Verified Collector" },
          createdAt: new Date().toISOString(),
        },
      });

      const res = await submitReview(product.id, product.slug, reviewForm);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(
          product.existingReview
            ? "Your review has been updated."
            : "Review catalogued successfully."
        );
        setIsWritingReview(false);
      }
    });
  };

  const handleReviewDelete = () => {
    startTransition(async () => {
      dispatchOptimisticReviews({ type: "DELETE", payload: product.existingReview.id });
      const res = await deleteReview(product.existingReview.id, product.slug);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Review removed.");
        setIsWritingReview(false);
        setReviewForm({ rating: 5, title: "", comment: "", images: [] });
      }
    });
  };

  const totalReviews = optimisticReviews.length;
  const averageRating =
    totalReviews > 0
      ? (
          optimisticReviews.reduce((acc, curr) => acc + curr.rating, 0) /
          totalReviews
        ).toFixed(1)
      : "0.0";

  const option1Values = useMemo(() => {
    if (!product.variants || !product.option1Name) return [];
    return [...new Set(product.variants.map((v) => v.option1Value).filter(Boolean))];
  }, [product.variants, product.option1Name]);

  const option2Values = useMemo(() => {
    if (!product.variants || !product.option2Name) return [];
    return [...new Set(product.variants.map((v) => v.option2Value).filter(Boolean))];
  }, [product.variants, product.option2Name]);

  const option3Values = useMemo(() => {
    if (!product.variants || !product.option3Name) return [];
    return [...new Set(product.variants.map((v) => v.option3Value).filter(Boolean))];
  }, [product.variants, product.option3Name]);

  // Sync viewing image with selected variant
  useEffect(() => {
    const rawVariantImg = selectedVariant?.imageUrl;
    const rawProductImg = product.imageUrl;
    const cleanImg = (img) =>
      img && !img.includes("picsum.photos") ? img : "/logo.png";

    if (rawVariantImg) {
      setViewingImage(cleanImg(rawVariantImg));
    } else if (rawProductImg) {
      setViewingImage(cleanImg(rawProductImg));
    } else {
      setViewingImage("/logo.png");
    }
  }, [selectedVariant, product.imageUrl]);

  // Observer for sticky mobile purchase bar
  useEffect(() => {
    if (!mainCtaRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar when main CTA scrolls out of view above
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(mainCtaRef.current);
    return () => observer.disconnect();
  }, []);

  // Lock body scroll and handle keyboard for lightbox
  useEffect(() => {
    if (lightboxData) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e) => {
        if (e.key === "Escape") setLightboxData(null);
        if (e.key === "ArrowRight") {
          setLightboxData((prev) => ({
            ...prev,
            index: (prev.index + 1) % prev.images.length,
          }));
        }
        if (e.key === "ArrowLeft") {
          setLightboxData((prev) => ({
            ...prev,
            index: (prev.index - 1 + prev.images.length) % prev.images.length,
          }));
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "unset";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "unset";
    }
  }, [lightboxData]);

  const handleTouchStart = (e) => setTouchStartX(e.changedTouches[0].clientX);
  const handleTouchEnd = (e) => {
    if (!lightboxData) return;
    const touchEndX = e.changedTouches[0].clientX;
    const distance = touchStartX - touchEndX;
    if (distance > 50) {
      setLightboxData((prev) => ({
        ...prev,
        index: (prev.index + 1) % prev.images.length,
      }));
    } else if (distance < -50) {
      setLightboxData((prev) => ({
        ...prev,
        index: (prev.index - 1 + prev.images.length) % prev.images.length,
      }));
    }
  };

  const activePrice = selectedVariant?.price || product.price || 0;
  const activeComparePrice = selectedVariant?.compareAtPrice || product.compareAtPrice;
  const activeInventoryCount =
    selectedVariant?.inventoryCount ?? product.inventoryCount ?? 10;

  const hasDiscount = activeComparePrice && activeComparePrice > activePrice;
  const discountPercent = hasDiscount
    ? Math.round(((activeComparePrice - activePrice) / activeComparePrice) * 100)
    : 0;

  const isSoldOut = activeInventoryCount <= 0;
  const isLowStock = !isSoldOut && activeInventoryCount <= 10;

  // Gather unique images
  const galleryImages = useMemo(() => {
    const images = new Set();
    const cleanAdd = (img) => {
      if (img && !img.includes("picsum.photos")) images.add(img);
    };
    cleanAdd(product.imageUrl);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(cleanAdd);
    }
    if (product.variants) {
      product.variants.forEach((v) => cleanAdd(v.imageUrl));
    }
    if (images.size === 0) images.add("/logo.png");
    return Array.from(images);
  }, [product]);

  const lotDisplay = product.lotNumber
    ? `No. ${String(product.lotNumber).padStart(3, "0")}`
    : `No. ${product.id ? product.id.slice(0, 3).toUpperCase() : "042"}`;

  const isFavorited = isInWishlist(product.id);

  const handleWishlistToggle = () => {
    const added = toggleItem(product);
    if (added) {
      toast.success(`${product.name} saved to your catalogue.`, {
        action: {
          label: "View Wishlist",
          onClick: () => (window.location.href = "/wishlist"),
        },
      });
    } else {
      toast("Removed from your catalogue.");
    }
  };

  const handleAddToCart = () => {
    if (isSoldOut) {
      toast.info("This piece has sold out. Join the Drop List for restocks.");
      return;
    }

    addItem({
      product,
      variant: selectedVariant,
      quantity,
    });

    toast.success(`${product.name} added to your bag.`, {
      action: {
        label: "View Bag",
        onClick: () => useCartStore.getState().setCartOpen(true),
      },
    });
  };

  return (
    <div className="w-full flex flex-col">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 w-full flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
        
        {/* LEFT COLUMN (7 Cols): 4:5 Master Gallery Plate with Double-Rule Frame */}
        <div className="w-full lg:w-[56%] flex flex-col">
          <div className="relative w-full">
            <DoubleRuleFrame offset={8}>
              <div className="relative aspect-[4/5] w-full bg-[#EFE9DE] overflow-hidden group">
                {viewingImage ? (
                  <Image
                    src={viewingImage}
                    alt={product.name}
                    fill
                    sizes="(min-width: 1024px) 56vw, 100vw"
                    priority
                    onClick={() => {
                      const idx = galleryImages.indexOf(viewingImage);
                      setLightboxData({
                        images: galleryImages,
                        index: Math.max(0, idx),
                      });
                    }}
                    className="object-contain p-8 sm:p-14 transition-transform duration-700 ease-out cursor-zoom-in group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-[#E6DFD0]" />
                )}

                {/* Top Overlay: Lot Number + Badges */}
                <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                  <span className="font-mono text-xs font-semibold tracking-wider text-[#675F54] bg-[#F7F3EC]/95 px-2.5 py-1 border border-[#DDD5C5]">
                    {lotDisplay}
                  </span>
                  {isSoldOut ? (
                    <Badge type="sold_out" />
                  ) : hasDiscount ? (
                    <Badge type="sale" discountPercent={discountPercent} />
                  ) : isLowStock ? (
                    <Badge type="low" remaining={activeInventoryCount} />
                  ) : null}
                </div>

                {/* Wishlist Button Top-Right */}
                <button
                  type="button"
                  onClick={handleWishlistToggle}
                  aria-label={isFavorited ? "Remove from wishlist" : "Save to wishlist"}
                  className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-[#F7F3EC]/95 hover:bg-white text-[#16130F] border border-[#DDD5C5] transition-all shadow-xs"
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
            </DoubleRuleFrame>

            {/* Museum Plate Caption */}
            <div className="mt-8 mb-4">
              <PlateCaption
                plate={product.lotNumber ? String(product.lotNumber) : "I"}
                title={product.name}
                subline={`${product.brand || "Atelier Guild"} · Direct Masterpiece Archival Entry`}
              />
            </div>

            {/* Thumbnails (Strict 4:5 Aspect Ratio) */}
            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setViewingImage(img)}
                    aria-label={`View plate ${idx + 1}`}
                    className={`flex-shrink-0 w-18 sm:w-20 aspect-[4/5] relative bg-[#EFE9DE] border transition-all ${
                      viewingImage === img
                        ? "border-[#16130F] shadow-sm ring-1 ring-[#16130F]"
                        : "border-[#DDD5C5] opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`Lot detail ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): Sticky Editorial Product Dossier */}
        <div className="w-full lg:w-[44%] flex flex-col lg:sticky lg:top-24">
          
          {/* Eyebrow & Provenance */}
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold">
              {product.brand || "Atelier Archive"}
            </span>
            <span className="text-[#675F54]">·</span>
            <span className="font-mono text-xs text-[#675F54]">{lotDisplay}</span>
          </div>

          {/* Master H1 */}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#16130F] font-normal tracking-tight mb-4 leading-[1.1]">
            {product.name}
          </h1>

          {/* Pricing & Scarcity */}
          <div className="flex items-baseline gap-4 mb-4 flex-wrap">
            <span className="font-serif text-3xl sm:text-4xl text-[#16130F] tabular-nums font-semibold">
              Rs. {Number(activePrice).toLocaleString("en-PK")}
            </span>
            {activeComparePrice && activeComparePrice > activePrice && (
              <span className="font-mono text-base text-[#675F54] line-through tabular-nums">
                Rs. {Number(activeComparePrice).toLocaleString("en-PK")}
              </span>
            )}
            {hasDiscount && (
              <span className="bg-[#A8231B] text-[#F7F3EC] px-2 py-0.5 text-xs font-mono font-semibold uppercase">
                Save {discountPercent}%
              </span>
            )}
          </div>

          {/* Real Stock Meter */}
          {activeInventoryCount > 0 && activeInventoryCount <= 10 && (
            <div className="mb-6 p-3.5 bg-[#EFE9DE] border border-[#DDD5C5]">
              <StockMeter remaining={activeInventoryCount} total={12} isDark={false} />
            </div>
          )}

          {/* Description */}
          <p className="font-sans font-light text-sm sm:text-base text-[#4F4A42] leading-relaxed mb-6">
            {product.description}
          </p>

          <div className="w-full h-px bg-[#DDD5C5] mb-6" />

          {/* Variant Selectors (0px Radius) */}
          <div className="flex flex-col gap-6 mb-8">
            {product.option1Name && option1Values.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#16130F] font-semibold">
                  {product.option1Name}: {selectedVariant?.option1Value}
                </span>
                <div className="flex flex-wrap gap-2">
                  {option1Values.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        let variant = product.variants.find(
                          (v) =>
                            v.option1Value === val &&
                            v.option2Value === selectedVariant?.option2Value &&
                            v.option3Value === selectedVariant?.option3Value
                        );
                        if (!variant) variant = product.variants.find((v) => v.option1Value === val);
                        if (variant) setSelectedVariant(variant);
                      }}
                      className={`px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all ${
                        selectedVariant?.option1Value === val
                          ? "border border-[#16130F] bg-[#16130F] text-[#F7F3EC] font-semibold shadow-xs"
                          : "border border-[#DDD5C5] bg-white text-[#4F4A42] hover:border-[#16130F] hover:text-[#16130F]"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.option2Name && option2Values.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#16130F] font-semibold">
                  {product.option2Name}: {selectedVariant?.option2Value}
                </span>
                <div className="flex flex-wrap gap-2">
                  {option2Values.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        let variant = product.variants.find(
                          (v) =>
                            v.option2Value === val &&
                            v.option1Value === selectedVariant?.option1Value &&
                            v.option3Value === selectedVariant?.option3Value
                        );
                        if (!variant) variant = product.variants.find((v) => v.option2Value === val);
                        if (variant) setSelectedVariant(variant);
                      }}
                      className={`px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all ${
                        selectedVariant?.option2Value === val
                          ? "border border-[#16130F] bg-[#16130F] text-[#F7F3EC] font-semibold shadow-xs"
                          : "border border-[#DDD5C5] bg-white text-[#4F4A42] hover:border-[#16130F] hover:text-[#16130F]"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.option3Name && option3Values.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#16130F] font-semibold">
                  {product.option3Name}: {selectedVariant?.option3Value}
                </span>
                <div className="flex flex-wrap gap-2">
                  {option3Values.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        let variant = product.variants.find(
                          (v) =>
                            v.option3Value === val &&
                            v.option1Value === selectedVariant?.option1Value &&
                            v.option2Value === selectedVariant?.option2Value
                        );
                        if (!variant) variant = product.variants.find((v) => v.option3Value === val);
                        if (variant) setSelectedVariant(variant);
                      }}
                      className={`px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all ${
                        selectedVariant?.option3Value === val
                          ? "border border-[#16130F] bg-[#16130F] text-[#F7F3EC] font-semibold shadow-xs"
                          : "border border-[#DDD5C5] bg-white text-[#4F4A42] hover:border-[#16130F] hover:text-[#16130F]"
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Buttons (52px Height) */}
          <div ref={mainCtaRef} className="flex flex-col sm:flex-row gap-3 mb-8 w-full">
            {/* Quantity Selector */}
            <div className="flex items-center border border-[#DDD5C5] h-[52px] bg-white shrink-0">
              <button
                type="button"
                className="w-12 h-full flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] transition-colors text-lg"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-12 text-center font-mono text-sm tabular-nums text-[#16130F] font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                className="w-12 h-full flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] transition-colors text-lg"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Primary Add to Bag Button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isSoldOut}
              className="flex-1 h-[52px] bg-[#16130F] text-[#F7F3EC] font-sans text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#4F4A42] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <span>{isSoldOut ? "Lot Sold Out" : "Add to Bag"}</span>
              <span>—</span>
              <span className="font-mono tabular-nums">
                Rs. {(activePrice * quantity).toLocaleString("en-PK")}
              </span>
            </button>
          </div>

          {/* Archival Trust Pillars */}
          <div className="p-4 bg-[#EFE9DE] border border-[#DDD5C5] mb-8 space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs text-[#16130F]">
              <span className="text-[#B08D4F]">▸</span>
              <span>100% Verified Provenance & Guild Hallmark</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#16130F]">
              <span className="text-[#B08D4F]">▸</span>
              <span>Complimentary Insured Courier Delivery Across Pakistan</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#16130F]">
              <span className="text-[#B08D4F]">▸</span>
              <span>7-Day Archival Exchange & Return Guarantee</span>
            </div>
          </div>

          {/* Accordions */}
          <div className="flex flex-col border-t border-[#DDD5C5]">
            {/* Specs Accordion */}
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === "specs" ? "" : "specs")}
              className="w-full py-4 flex justify-between items-center text-left border-b border-[#DDD5C5]"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-[#16130F] font-semibold">
                Curatorial Specifications
              </span>
              <span className="font-mono text-base text-[#675F54]">
                {activeTab === "specs" ? "−" : "+"}
              </span>
            </button>
            {activeTab === "specs" && (
              <div className="py-4 border-b border-[#DDD5C5]">
                {product.specifications ? (
                  <ul className="flex flex-col gap-2.5">
                    {(Array.isArray(product.specifications)
                      ? product.specifications
                      : Object.entries(product.specifications).map(([key, value]) => ({
                          key,
                          value,
                        }))
                    ).map((spec, i) => (
                      <li key={i} className="flex justify-between items-baseline text-xs">
                        <span className="font-mono uppercase text-[#7F5F33] font-semibold">
                          {spec.key}
                        </span>
                        <span className="font-sans text-[#16130F]">{spec.value}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-sans text-xs text-[#675F54] italic">
                    Pure handloom material, master guild cut, hallmark numbered lot.
                  </p>
                )}
              </div>
            )}

            {/* Delivery Accordion */}
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === "shipping" ? "" : "shipping")}
              className="w-full py-4 flex justify-between items-center text-left border-b border-[#DDD5C5]"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-[#16130F] font-semibold">
                Delivery & Packaging
              </span>
              <span className="font-mono text-base text-[#675F54]">
                {activeTab === "shipping" ? "−" : "+"}
              </span>
            </button>
            {activeTab === "shipping" && (
              <div className="py-4 border-b border-[#DDD5C5] text-xs text-[#4F4A42] leading-relaxed space-y-2">
                <p>
                  Every lot is wrapped in archival acid-free tissue paper and sealed inside our signature debossed forest-green gift case.
                </p>
                <p>
                  Delivered via tracked courier service in 2–4 business days across Karachi, Lahore, Islamabad, and all nationwide destinations. Cash on Delivery and Direct Bank Transfer accepted.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FULL WIDTH REVIEWS SECTION */}
      <section className="w-full border-t border-[#DDD5C5] mt-16 sm:mt-24 pt-16 sm:pt-20 bg-[#EFE9DE]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 flex flex-col lg:flex-row gap-12 lg:gap-20">
          
          {/* Reviews Summary */}
          <div className="w-full lg:w-[35%] flex flex-col">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold mb-2">
              Patron Commentary
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#16130F] font-normal tracking-tight mb-4">
              Verified Patron Reviews
            </h2>

            <div className="flex items-baseline gap-4 mb-6">
              <span className="font-serif text-5xl text-[#16130F] font-semibold">
                {averageRating}
              </span>
              <div className="flex flex-col">
                <div className="flex gap-1 text-[#B08D4F] mb-1">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-base">
                      {i < Math.round(Number(averageRating)) ? "★" : "☆"}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-xs text-[#675F54]">
                  Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (status !== "authenticated") {
                  toast.error("Please sign in to catalogue your review.");
                  return;
                }
                setIsWritingReview(!isWritingReview);
              }}
              className="w-full h-[52px] border border-[#16130F] text-[#16130F] font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors"
            >
              {isWritingReview
                ? "Cancel Review"
                : product.existingReview
                ? "Edit Your Review"
                : "Submit Patron Review"}
            </button>

            {/* Review Form */}
            {isWritingReview && (
              <form className="mt-8 flex flex-col gap-4" onSubmit={handleReviewSubmit}>
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-xs uppercase tracking-wider text-[#16130F] font-semibold">
                    Rating (1 to 5 Stars)
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        className={`w-10 h-10 border font-mono text-sm font-semibold transition-colors ${
                          reviewForm.rating >= star
                            ? "bg-[#16130F] text-[#F7F3EC] border-[#16130F]"
                            : "bg-white text-[#16130F] border-[#DDD5C5]"
                        }`}
                      >
                        {star}★
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono text-xs uppercase tracking-wider text-[#16130F] font-semibold">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="e.g. Masterful hand-weaving and impeccable finish"
                    className="border border-[#DDD5C5] px-3.5 py-2.5 bg-white text-xs text-[#16130F] focus:outline-none focus:border-[#16130F]"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono text-xs uppercase tracking-wider text-[#16130F] font-semibold">
                    Detailed Critique
                  </label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    rows={4}
                    placeholder="Share your experience regarding texture, color accuracy, and craft quality."
                    className="border border-[#DDD5C5] px-3.5 py-2.5 bg-white text-xs text-[#16130F] focus:outline-none focus:border-[#16130F]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full h-[52px] bg-[#16130F] text-[#F7F3EC] font-sans text-xs uppercase tracking-wider font-semibold hover:bg-[#4F4A42] transition-colors disabled:opacity-50"
                >
                  {isPending ? "Recording Review..." : "Catalogue Review →"}
                </button>
              </form>
            )}
          </div>

          {/* Reviews List */}
          <div className="w-full lg:w-[65%] flex flex-col gap-8">
            {optimisticReviews.length > 0 ? (
              optimisticReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-[#F7F3EC] border border-[#DDD5C5] p-6 sm:p-8 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex text-[#B08D4F] text-sm">
                        {[...Array(5)].map((_, i) => (
                          <span key={i}>{i < review.rating ? "★" : "☆"}</span>
                        ))}
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#16130F]">
                        {review.user?.name || "Verified Patron"}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#675F54]">
                      {new Date(review.createdAt).toLocaleDateString("en-PK", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {review.title && (
                    <h3 className="font-serif text-xl text-[#16130F] font-normal">
                      {review.title}
                    </h3>
                  )}

                  {review.comment && (
                    <p className="font-sans text-xs sm:text-sm text-[#4F4A42] leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-[#F7F3EC] border border-[#DDD5C5] p-12 text-center flex flex-col items-center">
                <span className="font-serif text-2xl text-[#16130F] mb-2 font-normal">
                  No patron commentary recorded yet
                </span>
                <p className="font-sans text-xs text-[#675F54] max-w-md">
                  Be the first to inspect this lot and submit your authentication review.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STICKY MOBILE BOTTOM PURCHASE BAR (56px) */}
      <div
        className={`fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#F7F3EC] border-t border-[#DDD5C5] px-4 py-2 flex items-center justify-between shadow-lg transition-transform duration-300 ${
          showStickyBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex flex-col max-w-[55%]">
          <span className="font-serif text-sm text-[#16130F] truncate font-medium">
            {product.name}
          </span>
          <span className="font-mono text-xs text-[#7F5F33] font-semibold tabular-nums">
            Rs. {Number(activePrice).toLocaleString("en-PK")}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isSoldOut}
          className="h-10 px-5 bg-[#16130F] text-[#F7F3EC] font-sans text-xs uppercase tracking-wider font-semibold hover:bg-[#4F4A42] transition-colors disabled:opacity-50"
        >
          {isSoldOut ? "Sold Out" : "Add to Bag"}
        </button>
      </div>

      {/* Lightbox Modal */}
      {lightboxData && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#16130F]/95 p-4 md:p-12"
          onClick={() => setLightboxData(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            onClick={() => setLightboxData(null)}
            className="absolute top-6 right-6 text-[#F7F3EC] hover:text-[#B08D4F] transition-colors z-[110]"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div
            className="relative w-full h-full max-w-5xl mx-auto flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightboxData.images[lightboxData.index]}
              alt="Archival plate inspection"
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
