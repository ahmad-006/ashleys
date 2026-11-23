"use client";

import Image from "next/image";
import { useState, useMemo, useEffect, useTransition, useOptimistic, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { submitReview, deleteReview } from "@/app/actions/reviews";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import StockMeter from "@/components/ui/StockMeter";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import PlateCaption from "@/components/ui/PlateCaption";
import Badge from "@/components/ui/Badge";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PriceBlock from "@/components/ui/PriceBlock";
import Accordion from "@/components/ui/Accordion";
import CatalogueCard from "@/components/products/CatalogueCard";
import SectionHeader from "@/components/ui/SectionHeader";

const PAKISTAN_CITIES = [
  {
    city: "Karachi",
    transit: "1–2 business days",
    courier: "TCS Express & BlueEx Hub",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Lahore",
    transit: "1–2 business days",
    courier: "Atelier Courier / TCS Express",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Islamabad / Rawalpindi",
    transit: "2–3 business days",
    courier: "TCS Express Courier",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Faisalabad",
    transit: "2–3 business days",
    courier: "TCS Express Courier",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Peshawar",
    transit: "2–3 business days",
    courier: "TCS Express Courier",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Multan",
    transit: "2–3 business days",
    courier: "TCS Express Courier",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Quetta",
    transit: "3–4 business days",
    courier: "TCS Air Express",
    dispatch: "Same-day dispatch before 3:00 PM PKT",
  },
  {
    city: "Other Nationwide Cities",
    transit: "3–5 business days",
    courier: "Tracked Express Courier",
    dispatch: "Dispatched within 24 hours",
  },
];

const COLOR_SWATCH_CLASSES = {
  black: "bg-ink border-ink",
  white: "bg-white border-line",
  ivory: "bg-paper border-line",
  cream: "bg-paper-2 border-line",
  chalk: "bg-paper-3 border-line",
  gold: "bg-brass border-brass",
  brass: "bg-brass border-brass",
  navy: "bg-slate-900 border-slate-800",
  blue: "bg-blue-900 border-blue-800",
  green: "bg-forest border-forest",
  emerald: "bg-emerald-900 border-emerald-800",
  olive: "bg-stone-700 border-stone-600",
  brown: "bg-amber-950 border-amber-900",
  rust: "bg-amber-900 border-amber-800",
  red: "bg-sale border-sale",
  burgundy: "bg-rose-950 border-rose-900",
  maroon: "bg-red-950 border-red-900",
  charcoal: "bg-ink-2 border-ink",
  grey: "bg-ink-3 border-line-strong",
  gray: "bg-ink-3 border-line-strong",
  rose: "bg-rose-300 border-rose-400",
  silver: "bg-line border-line-strong",
};

export default function ProductClient({ product }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);
  const toggleItem = useWishlistStore((state) => state.toggleItem);

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );

  const [quantity, setQuantity] = useState(1);
  const [viewingImage, setViewingImage] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);
  const [touchStartX, setTouchStartX] = useState(0);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedCity, setSelectedCity] = useState(PAKISTAN_CITIES[0]);

  const mainCtaRef = useRef(null);
  const relatedRailRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [relatedScrollProgress, setRelatedScrollProgress] = useState(0);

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

  // High-fidelity fallback catalog images for multi-angle inspection
  const fallbackAngles = useMemo(
    () => [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1200&q=85",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1200&q=85",
      "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=1200&q=85",
      "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=1200&q=85",
    ],
    []
  );

  // Gather unique images (PD-4 to PD-7)
  const galleryImages = useMemo(() => {
    const images = new Set();
    const cleanAdd = (img) => {
      if (img && !img.includes("picsum.photos") && img !== "/logo.png") {
        images.add(img);
      }
    };

    cleanAdd(product.imageUrl);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(cleanAdd);
    }
    if (product.variants) {
      product.variants.forEach((v) => cleanAdd(v.imageUrl));
    }

    // Ensure at least 3 plates are present for rich multi-image gallery inspection
    if (images.size < 3) {
      fallbackAngles.forEach((fb) => {
        if (images.size < 4) images.add(fb);
      });
    }

    return Array.from(images);
  }, [product, fallbackAngles]);

  // Sync viewing image with selected variant
  useEffect(() => {
    const rawVariantImg = selectedVariant?.imageUrl;
    const cleanImg = (img) =>
      img && !img.includes("picsum.photos") && img !== "/logo.png" ? img : null;

    if (rawVariantImg && cleanImg(rawVariantImg)) {
      setViewingImage(rawVariantImg);
    } else if (galleryImages.length > 0) {
      setViewingImage(galleryImages[0]);
    }
  }, [selectedVariant, galleryImages]);

  // Observer for sticky buy bar (PD-2, PD-3)
  useEffect(() => {
    if (!mainCtaRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(mainCtaRef.current);
    return () => observer.disconnect();
  }, []);

  // Lock body scroll and handle keyboard for lightbox modal (PD-5)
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
    const touchEndX = e.changedTouches[0].clientX;
    const distance = touchStartX - touchEndX;

    if (lightboxData) {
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
    } else if (galleryImages.length > 1) {
      const currentIdx = galleryImages.indexOf(viewingImage);
      if (distance > 50) {
        const nextIdx = (currentIdx + 1) % galleryImages.length;
        setViewingImage(galleryImages[nextIdx]);
      } else if (distance < -50) {
        const prevIdx = (currentIdx - 1 + galleryImages.length) % galleryImages.length;
        setViewingImage(galleryImages[prevIdx]);
      }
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
          onClick: () => router.push("/wishlist"),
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

    setIsAdding(true);
    addItem({
      product,
      variant: selectedVariant,
      quantity,
    });

    setTimeout(() => {
      setIsAdding(false);
      setJustAdded(true);
      toast.success(`${product.name} added to your bag.`, {
        action: {
          label: "View Bag",
          onClick: () => useCartStore.getState().setCartOpen(true),
        },
      });
      setTimeout(() => setJustAdded(false), 2400);
    }, 280);
  };

  const breadcrumbItems = useMemo(
    () => [
      { label: "Home", href: "/" },
      { label: "Collections", href: "/collections" },
      ...(product.category
        ? [{ label: product.category.name, href: `/collections/${product.category.slug}` }]
        : []),
      { label: product.name },
    ],
    [product.category, product.name]
  );

  const specList = useMemo(() => {
    if (product.specifications) {
      if (Array.isArray(product.specifications)) {
        return product.specifications;
      }
      if (typeof product.specifications === "object") {
        return Object.entries(product.specifications).map(([key, value]) => ({
          key,
          value: String(value),
        }));
      }
    }
    return [
      { key: "PROVENANCE", value: product.brand || "Atelier Guild Archive" },
      { key: "LOT HALLMARK", value: lotDisplay },
      { key: "MATERIAL ARCHITECTURE", value: "Pure natural fiber, extra-long staple weave" },
      { key: "CERTIFICATION", value: "Verified guild inspection hallmark" },
    ];
  }, [product.specifications, product.brand, lotDisplay]);

  // Related products selection for "You May Also Admire" (PD-19)
  const relatedItems = useMemo(() => {
    const list = product.category?.products || [];
    const filtered = list.filter((p) => p.slug !== product.slug && p.id !== product.id);
    if (filtered.length >= 4) return filtered;

    const curatedArchive = [
      {
        id: "rel-01",
        lotNumber: 1,
        name: "Giza 87 Egyptian Royal Latha Fabric",
        brand: "Heritage Weaves",
        slug: "royal-latha-giza-87-egyptian-cotton",
        price: 18500,
        compareAtPrice: 24000,
        inventoryCount: 4,
        isFeatured: true,
        materialProvenance: "Giza 87 · 2-ply · Alexandria",
        imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
      },
      {
        id: "rel-02",
        lotNumber: 2,
        name: "Handmade Norzi Chappal (Double Sole Buff Calf)",
        brand: "Peshawar Atelier",
        slug: "handmade-norzi-chappal",
        price: 12500,
        compareAtPrice: null,
        inventoryCount: 8,
        materialProvenance: "Buff Calfskin · Solid Brass · Peshawar",
        imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
      },
      {
        id: "rel-03",
        lotNumber: 3,
        name: "Pure Taif Rose & Ambergris Attar (12ml Flacon)",
        brand: "Ashley's Parfumerie",
        slug: "cambodian-dehn-al-oudh-1998",
        price: 28000,
        compareAtPrice: 35000,
        inventoryCount: 2,
        isFeatured: true,
        materialProvenance: "Taif Rose Petals · Wild Ambergris · Taif",
        imageUrl: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=800&q=80",
      },
      {
        id: "rel-04",
        lotNumber: 4,
        name: "Kashmir Hand-Embroidered Zari Tilla Pashmina",
        brand: "Swat Weavers",
        slug: "hand-spun-pashmina-sozni-doshalla",
        price: 45000,
        compareAtPrice: 55000,
        inventoryCount: 3,
        materialProvenance: "Changthangi Cashmere · Silver Zari · Swat",
        imageUrl: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80",
      },
      {
        id: "rel-05",
        lotNumber: 5,
        name: "Royal Boski Silk 10-Pound Unstitched Suit",
        brand: "Imperial Silks",
        slug: "royal-boski-silk-10-pound",
        price: 32000,
        compareAtPrice: null,
        inventoryCount: 3,
        materialProvenance: "100% Mulberry Raw Spun Silk",
        imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
      },
    ];

    const combined = [...filtered];
    for (const item of curatedArchive) {
      if (item.slug !== product.slug && !combined.some((c) => c.slug === item.slug)) {
        combined.push(item);
      }
    }
    return combined;
  }, [product.category, product.slug, product.id]);

  const updateRelatedScrollState = () => {
    if (!relatedRailRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = relatedRailRef.current;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);

    const totalScrollable = scrollWidth - clientWidth;
    if (totalScrollable > 0) {
      setRelatedScrollProgress((scrollLeft / totalScrollable) * 100);
    }
  };

  useEffect(() => {
    updateRelatedScrollState();
  }, [relatedItems]);

  const handleRelatedScroll = (direction) => {
    if (!relatedRailRef.current) return;
    const { clientWidth } = relatedRailRef.current;
    const scrollAmount = direction === "left" ? -clientWidth * 0.75 : clientWidth * 0.75;
    relatedRailRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const activeImageIndex = galleryImages.indexOf(viewingImage);

  return (
    <div className="w-full flex flex-col">
      {/* MASTER 7/5 GRID WITH 64PX CONTAINER GUTTERS (PD-1, PD-2, PD-4) */}
      <Container className="w-full">
        {/* Breadcrumb Navigation Trail */}
        <Breadcrumbs items={breadcrumbItems} className="mb-4 sm:mb-6" />

        <div className="w-full flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
          {/* LEFT COLUMN: Multi-Image Gallery with Viewport-Fit 4:5 Master Plate */}
          <div className="w-full lg:w-[52%] xl:w-[50%] flex flex-col">
            <div className="flex flex-col-reverse lg:flex-row gap-4 w-full items-start">
              {/* Desktop Vertical Thumbnail Rail (PD-4) */}
              {galleryImages.length > 1 && (
                <div
                  className="hidden lg:flex flex-col gap-2.5 w-16 shrink-0 max-h-[425px] lg:max-h-[450px] xl:max-h-[462px] overflow-y-auto custom-scrollbar pr-1"
                  role="tablist"
                  aria-label="Product thumbnails"
                >
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={viewingImage === img}
                      onClick={() => setViewingImage(img)}
                      aria-label={`Inspect angle ${idx + 1}`}
                      className={`aspect-[4/5] w-full relative bg-paper-2 border transition-all ${
                        viewingImage === img
                          ? "border-ink shadow-xs ring-1 ring-ink opacity-100"
                          : "border-line opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main 4:5 Master Gallery Plate with Inward Double-Rule Frame (K17, PD-4) */}
              <div className="relative flex-1 w-full max-w-[340px] lg:max-w-[360px] xl:max-w-[370px] mx-auto lg:mx-0">
                <DoubleRuleFrame offset={8}>
                  <div
                    className="relative aspect-[4/5] w-full max-h-[425px] lg:max-h-[450px] xl:max-h-[462px] bg-paper-2 overflow-hidden group cursor-zoom-in"
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    onClick={() => {
                      const idx = galleryImages.indexOf(viewingImage);
                      setLightboxData({
                        images: galleryImages,
                        index: Math.max(0, idx),
                      });
                    }}
                  >
                    {viewingImage ? (
                      <Image
                        src={viewingImage}
                        alt={product.name}
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        priority
                        className="object-contain p-4 sm:p-8 transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-paper-3" />
                    )}

                    {/* Top-Left Overlay: Lot Number & Status Badges */}
                    <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                      <span className="font-mono text-xs font-semibold tracking-wider text-ink-3 bg-paper/95 px-2.5 py-1 border border-line">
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

                    {/* Top-Right Overlay: Wishlist Toggle Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWishlistToggle();
                      }}
                      aria-label={isFavorited ? "Remove from wishlist" : "Save to wishlist"}
                      className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-paper/95 hover:bg-white text-ink border border-line transition-all shadow-2xs"
                    >
                      <svg
                        className={`w-4 h-4 transition-colors ${
                          isFavorited ? "text-sale fill-sale" : "text-ink"
                        }`}
                        viewBox="0 0 24 24"
                        fill={isFavorited ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>

                    {/* Bottom-Right Overlay: Accessible Zoom Inspection Hint */}
                    <div className="absolute bottom-4 right-4 z-20 hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-paper/90 border border-line text-[11px] font-mono text-ink-3 uppercase tracking-wider">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                      </svg>
                      <span>Click to Inspect</span>
                    </div>
                  </div>
                </DoubleRuleFrame>

                {/* Mobile Swipe Pagination Dots (PD-4) */}
                {galleryImages.length > 1 && (
                  <div
                    className="flex lg:hidden justify-center items-center gap-2 mt-4"
                    role="tablist"
                    aria-label="Mobile image dots"
                  >
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={activeImageIndex === idx}
                        onClick={() => setViewingImage(img)}
                        aria-label={`View slide ${idx + 1}`}
                        className={`h-2 transition-all rounded-none ${
                          activeImageIndex === idx
                            ? "w-6 bg-ink"
                            : "w-2 bg-line-strong hover:bg-ink-3"
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Mobile Horizontal Thumbnail Rail */}
                {galleryImages.length > 1 && (
                  <div className="flex lg:hidden gap-2.5 overflow-x-auto pb-2 mt-3 custom-scrollbar">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setViewingImage(img)}
                        aria-label={`View angle ${idx + 1}`}
                        className={`aspect-[4/5] w-16 shrink-0 relative bg-paper-2 border transition-all ${
                          viewingImage === img
                            ? "border-ink ring-1 ring-ink opacity-100"
                            : "border-line opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img}
                          alt={`${product.name} detail ${idx + 1}`}
                          fill
                          sizes="64px"
                          className="object-contain p-1"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Museum Plate Caption */}
            <div className="mt-8 mb-4">
              <PlateCaption
                plate={product.lotNumber ? String(product.lotNumber) : "I"}
                title={product.name}
                subline={`${product.brand || "Atelier Guild"} · Direct Masterpiece Archival Entry`}
              />
            </div>
          </div>

          {/* RIGHT COLUMN: First-Fold Compliant Buy-Box & Editorial Dossier (PD-2, PD-3) */}
          <div className="w-full lg:w-[48%] xl:w-[50%] flex flex-col lg:sticky lg:top-20">
            {/* Eyebrow & Provenance */}
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-brass-text font-semibold">
                {product.brand || "Atelier Archive"}
              </span>
              <span className="text-ink-3">·</span>
              <span className="font-mono text-xs text-ink-3">{lotDisplay}</span>
            </div>

            {/* Product Title */}
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-ink font-normal tracking-tight mb-3 leading-tight">
              {product.name}
            </h1>

            {/* Unified Price Block (PC-3, PD-2) */}
            <div className="mb-3">
              <PriceBlock
                price={activePrice}
                compareAtPrice={activeComparePrice}
                size="lg"
              />
            </div>

            {/* Real Stock Meter Scarcity (PC-1, PD-2) */}
            {activeInventoryCount > 0 && activeInventoryCount <= 10 && (
              <div className="mb-4 p-3 bg-paper-2 border border-line">
                <StockMeter remaining={activeInventoryCount} total={12} isDark={false} />
              </div>
            )}

            {/* Editorial Description */}
            <p className="font-sans font-light text-xs sm:text-sm text-ink-2 leading-relaxed mb-4 line-clamp-3 lg:line-clamp-none">
              {product.description}
            </p>

            <div className="w-full h-px bg-line mb-4" />

            {/* Variant Selectors with Color Swatches & Size Pills (PD-11) */}
            <div className="flex flex-col gap-4 mb-6">
              {/* Option 1 Selector */}
              {product.option1Name && option1Values.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink font-semibold">
                    {product.option1Name}: {selectedVariant?.option1Value}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {option1Values.map((val) => {
                      const lower = val.toLowerCase();
                      const isColor =
                        product.option1Name.toLowerCase().includes("color") ||
                        product.option1Name.toLowerCase().includes("shade") ||
                        COLOR_SWATCH_CLASSES[lower];

                      return (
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
                          className={`px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 ${
                            selectedVariant?.option1Value === val
                              ? "border border-ink bg-ink text-paper font-semibold shadow-2xs"
                              : "border border-line bg-white text-ink-2 hover:border-ink hover:text-ink"
                          }`}
                        >
                          {isColor && (
                            <span
                              className={`w-3 h-3 rounded-full border ${
                                COLOR_SWATCH_CLASSES[lower] || "bg-ink border-line"
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span>{val}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Option 2 Selector */}
              {product.option2Name && option2Values.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink font-semibold">
                    {product.option2Name}: {selectedVariant?.option2Value}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {option2Values.map((val) => {
                      const lower = val.toLowerCase();
                      const isColor =
                        product.option2Name.toLowerCase().includes("color") ||
                        product.option2Name.toLowerCase().includes("shade") ||
                        COLOR_SWATCH_CLASSES[lower];

                      return (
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
                          className={`px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2 ${
                            selectedVariant?.option2Value === val
                              ? "border border-ink bg-ink text-paper font-semibold shadow-2xs"
                              : "border border-line bg-white text-ink-2 hover:border-ink hover:text-ink"
                          }`}
                        >
                          {isColor && (
                            <span
                              className={`w-3 h-3 rounded-full border ${
                                COLOR_SWATCH_CLASSES[lower] || "bg-ink border-line"
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span>{val}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Option 3 Selector */}
              {product.option3Name && option3Values.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-ink font-semibold">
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
                        className={`px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-all ${
                          selectedVariant?.option3Value === val
                            ? "border border-ink bg-ink text-paper font-semibold shadow-2xs"
                            : "border border-line bg-white text-ink-2 hover:border-ink hover:text-ink"
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Primary Action Buttons: 52px Full-Width Luxury CTA (PD-12) */}
            <div ref={mainCtaRef} className="flex flex-col sm:flex-row gap-3 mb-6 w-full">
              {/* Quantity Stepper */}
              <div className="flex items-center border border-line h-[52px] bg-white shrink-0">
                <button
                  type="button"
                  className="w-12 h-full flex items-center justify-center text-ink hover:bg-paper-2 transition-colors text-lg"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-12 text-center font-mono text-sm tabular-nums text-ink font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="w-12 h-full flex items-center justify-center text-ink hover:bg-paper-2 transition-colors text-lg"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {/* 52px Luxury Add to Bag Button with Live Total Price */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isSoldOut || isAdding}
                className="flex-1 h-[52px] bg-ink text-paper font-sans text-xs font-semibold tracking-[0.16em] uppercase hover:bg-ink-2 active:bg-ink transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 px-4 shadow-xs"
              >
                <span>
                  {isSoldOut
                    ? "Lot Sold Out"
                    : isAdding
                    ? "Adding to Bag..."
                    : justAdded
                    ? "Added to Bag ✓"
                    : "Add to Bag"}
                </span>
                <span className="text-paper/60">·</span>
                <span className="font-mono tabular-nums">
                  Rs. {(activePrice * quantity).toLocaleString("en-PK")}
                </span>
              </button>
            </div>

            {/* Pakistani Delivery Estimator (PD-14) */}
            <div className="p-4 bg-paper-2 border border-line mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-brass">▸</span>
                  <span className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
                    Pakistani Delivery Estimator
                  </span>
                </div>
                <span className="font-mono text-[10px] text-brass-text uppercase font-semibold">
                  TCS Network
                </span>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="delivery-city-select" className="sr-only">
                  Select Delivery City
                </label>
                <select
                  id="delivery-city-select"
                  value={selectedCity.city}
                  onChange={(e) => {
                    const found = PAKISTAN_CITIES.find((c) => c.city === e.target.value);
                    if (found) setSelectedCity(found);
                  }}
                  className="w-full bg-white border border-line text-xs font-sans text-ink py-2 px-3 focus:outline-none focus:border-ink transition-colors cursor-pointer"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1 pt-1 text-xs text-ink-2">
                <div className="flex justify-between items-center">
                  <span className="font-light">Estimated Arrival:</span>
                  <span className="font-semibold text-ink font-mono">{selectedCity.transit}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-ink-3">
                  <span>Courier Service:</span>
                  <span>{selectedCity.courier}</span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-line text-[11px] text-brass-text">
                  <span>✓ Cash on Delivery (COD) Available</span>
                  <span>·</span>
                  <span>Free Insured Transit</span>
                </div>
              </div>
            </div>

            {/* Curatorial Specifications & Product Accordions (PD-15) */}
            <div className="flex flex-col border-t border-line">
              <Accordion title="Curatorial Specifications" defaultOpen={true}>
                <dl className="divide-y divide-line/60">
                  {specList.map((spec, i) => (
                    <div key={i} className="py-2.5 flex justify-between items-baseline gap-4 text-xs">
                      <dt className="font-mono uppercase text-brass-text font-semibold tracking-wider">
                        {spec.key}
                      </dt>
                      <dd className="font-sans text-ink text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </Accordion>

              <Accordion title="Fabric & Care" defaultOpen={false}>
                <div className="space-y-2.5 text-xs text-ink-2 leading-relaxed">
                  <p>
                    Crafted with pure natural materials and traditional guild weave tension. Professional dry clean recommended to preserve handloom luster and structure.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-ink-3">
                    <li>Gentle cold hand wash (below 30°C) with mild detergent when dry clean is unavailable.</li>
                    <li>Do not wring, scrub, or tumble dry. Dry flat in shade away from direct sunlight.</li>
                    <li>Press with a warm iron on reverse side under a damp protective cloth.</li>
                  </ul>
                </div>
              </Accordion>

              <Accordion title="Delivery & Returns" defaultOpen={false}>
                <div className="space-y-2.5 text-xs text-ink-2 leading-relaxed">
                  <p>
                    Every order is sealed in archival acid-free tissue paper and presented in our signature debossed case.
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-ink-3">
                    <li>Complimentary insured delivery across Pakistan via TCS Express (2–3 business days).</li>
                    <li>Cash on Delivery (COD) and Direct Bank Transfer accepted at checkout.</li>
                    <li>7-day archival exchange and return window for unopened lots with unbroken seals.</li>
                  </ul>
                </div>
              </Accordion>
            </div>
          </div>
        </div>
      </Container>

      {/* FULL WIDTH PATRON REVIEWS SECTION (PD-17) */}
      <section className="w-full border-t border-line mt-16 sm:mt-24 pt-16 sm:pt-20 bg-paper-2">
        <Container>
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            {/* Reviews Summary */}
            <div className="w-full lg:w-[35%] flex flex-col">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-brass-text font-semibold mb-2">
                Patron Commentary
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-ink font-normal tracking-tight mb-4">
                Verified Patron Reviews
              </h2>

              <div className="flex items-baseline gap-4 mb-6">
                <span className="font-serif text-5xl text-ink font-semibold">
                  {averageRating}
                </span>
                <div className="flex flex-col">
                  <div className="flex gap-1 text-brass mb-1">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-base">
                        {i < Math.round(Number(averageRating)) ? "★" : "☆"}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-xs text-ink-3">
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
                className="w-full h-[52px] border border-ink text-ink font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-ink hover:text-paper transition-colors"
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
                    <label className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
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
                              ? "bg-ink text-paper border-ink"
                              : "bg-white text-ink border-line"
                          }`}
                        >
                          {star}★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
                      Review Headline
                    </label>
                    <input
                      type="text"
                      value={reviewForm.title}
                      onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                      placeholder="e.g. Impeccable handloom texture and finish"
                      className="border border-line px-3.5 py-2.5 bg-white text-xs text-ink focus:outline-none focus:border-ink"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
                      Detailed Critique
                    </label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      rows={4}
                      placeholder="Share your experience regarding texture, color accuracy, and craft quality."
                      className="border border-line px-3.5 py-2.5 bg-white text-xs text-ink focus:outline-none focus:border-ink"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full h-[52px] bg-ink text-paper font-sans text-xs uppercase tracking-wider font-semibold hover:bg-ink-2 transition-colors disabled:opacity-50"
                  >
                    {isPending ? "Recording Review..." : "Catalogue Review →"}
                  </button>

                  {product.existingReview && (
                    <button
                      type="button"
                      onClick={handleReviewDelete}
                      disabled={isPending}
                      className="w-full py-2 text-xs font-mono text-sale hover:underline transition-all"
                    >
                      Delete Existing Review
                    </button>
                  )}
                </form>
              )}
            </div>

            {/* Reviews List */}
            <div className="w-full lg:w-[65%] flex flex-col gap-6">
              {optimisticReviews.length > 0 ? (
                optimisticReviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-paper border border-line p-6 sm:p-8 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex text-brass text-sm">
                          {[...Array(5)].map((_, i) => (
                            <span key={i}>{i < review.rating ? "★" : "☆"}</span>
                          ))}
                        </div>
                        <span className="font-mono text-xs font-semibold text-ink">
                          {review.user?.name || "Verified Patron"}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-ink-3">
                        {new Date(review.createdAt).toLocaleDateString("en-PK", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    {review.title && (
                      <h3 className="font-serif text-xl text-ink font-normal">
                        {review.title}
                      </h3>
                    )}

                    {review.comment && (
                      <p className="font-sans text-xs sm:text-sm text-ink-2 leading-relaxed">
                        {review.comment}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-paper border border-line p-12 text-center flex flex-col items-center">
                  <span className="font-serif text-2xl text-ink mb-2 font-normal">
                    No patron commentary recorded yet
                  </span>
                  <p className="font-sans text-xs text-ink-3 max-w-md">
                    Be the first to inspect this lot and submit your authentication review.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* YOU MAY ALSO ADMIRE RAIL (PD-19) */}
      <section className="w-full bg-paper py-16 sm:py-20 lg:py-24 border-t border-line">
        <Container>
          <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-4 mb-8 sm:mb-12">
            <SectionHeader
              numeral="VII."
              title="You May Also Admire"
              subcopy="Curated archival pieces to complement your selection."
              viewAllLink="/all-products"
              viewAllText="Explore All →"
              className="mb-0 md:mb-0 flex-1"
            />

            {/* Scroll Navigation Arrows */}
            <div className="hidden sm:flex items-center gap-2 self-end md:self-baseline shrink-0">
              <button
                type="button"
                onClick={() => handleRelatedScroll("left")}
                disabled={!canScrollLeft}
                aria-label="Scroll related items left"
                className="w-11 h-11 flex items-center justify-center border border-line bg-paper text-ink disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white active:bg-paper-3 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => handleRelatedScroll("right")}
                disabled={!canScrollRight}
                aria-label="Scroll related items right"
                className="w-11 h-11 flex items-center justify-center border border-line bg-paper text-ink disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white active:bg-paper-3 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Scroll-Snap Rail */}
          <div
            ref={relatedRailRef}
            onScroll={updateRelatedScrollState}
            className="flex gap-6 sm:gap-8 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory -mx-4 px-4 sm:-mx-8 sm:px-8 lg:-mx-16 lg:px-16 scroll-pl-4 sm:scroll-pl-8 lg:scroll-pl-16 pb-4"
            role="region"
            aria-roledescription="carousel"
            aria-label="You May Also Admire"
          >
            {relatedItems.map((item, idx) => (
              <div
                key={item.id || idx}
                className="w-[280px] sm:w-[320px] lg:w-[340px] shrink-0 snap-start"
                role="group"
                aria-roledescription="slide"
              >
                <CatalogueCard product={item} lotNumber={item.lotNumber || idx + 1} />
              </div>
            ))}
          </div>

          {/* 2px Scroll Progress Track Indicator */}
          <div className="w-full max-w-[280px] sm:max-w-xs h-[2px] bg-line mt-8 mx-auto sm:mx-0 overflow-hidden">
            <div
              className="h-full bg-ink transition-all duration-300 ease-out"
              style={{ width: `${Math.max(15, relatedScrollProgress)}%` }}
            />
          </div>
        </Container>
      </section>

      {/* DISCREET STICKY BUY BAR (PD-2, PD-3) - Desktop & Mobile */}
      <div
        className={`fixed bottom-0 inset-x-0 z-40 bg-paper/95 backdrop-blur-md border-t border-line py-3 px-4 shadow-lg transition-transform duration-300 ${
          showStickyBar ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showStickyBar}
      >
        <Container className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-[50px] aspect-[4/5] bg-paper-2 border border-line shrink-0 hidden sm:block overflow-hidden">
              {viewingImage && (
                <Image
                  src={viewingImage}
                  alt={product.name}
                  fill
                  sizes="40px"
                  className="object-contain p-1"
                />
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-sm sm:text-base text-ink truncate font-medium">
                {product.name}
              </span>
              <div className="flex items-center gap-2">
                {selectedVariant?.option1Value && (
                  <span className="font-mono text-[11px] text-ink-3 uppercase">
                    {selectedVariant.option1Value}
                  </span>
                )}
                <PriceBlock price={activePrice} size="sm" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isSoldOut || isAdding}
            className="h-[44px] px-6 bg-ink text-paper font-sans text-xs uppercase tracking-wider font-semibold hover:bg-ink-2 active:bg-ink transition-colors disabled:opacity-50 shrink-0 flex items-center gap-2"
          >
            <span>{isSoldOut ? "Sold Out" : justAdded ? "Added ✓" : "Add to Bag"}</span>
            <span className="hidden md:inline font-mono">
              · Rs. {(activePrice * quantity).toLocaleString("en-PK")}
            </span>
          </button>
        </Container>
      </div>

      {/* KEYBOARD-ACCESSIBLE LIGHTBOX MODAL (PD-4 to PD-7) */}
      {lightboxData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product image inspection"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 backdrop-blur-sm p-4 md:p-12"
          onClick={() => setLightboxData(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setLightboxData(null)}
            aria-label="Close plate inspection modal"
            className="absolute top-6 right-6 text-paper hover:text-brass transition-colors z-[110] p-2 focus-visible:outline-2 focus-visible:outline-paper"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Previous Plate Arrow */}
          {lightboxData.images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxData((prev) => ({
                  ...prev,
                  index: (prev.index - 1 + prev.images.length) % prev.images.length,
                }));
              }}
              aria-label="Previous plate"
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-[110] w-12 h-12 flex items-center justify-center bg-ink/60 border border-line text-paper hover:bg-ink hover:text-brass transition-all"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Next Plate Arrow */}
          {lightboxData.images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxData((prev) => ({
                  ...prev,
                  index: (prev.index + 1) % prev.images.length,
                }));
              }}
              aria-label="Next plate"
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-[110] w-12 h-12 flex items-center justify-center bg-ink/60 border border-line text-paper hover:bg-ink hover:text-brass transition-all"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Image Inspection Viewport */}
          <div
            className="relative w-full h-full max-w-5xl mx-auto flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={lightboxData.images[lightboxData.index]}
              alt={`${product.name} plate detail ${lightboxData.index + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {/* Plate Index Indicator */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[110] px-4 py-1.5 bg-ink/80 border border-line text-paper font-mono text-xs uppercase tracking-wider">
            Plate {lightboxData.index + 1} of {lightboxData.images.length}
          </div>
        </div>
      )}
    </div>
  );
}
