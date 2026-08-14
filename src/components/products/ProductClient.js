"use client";
import { useState, useMemo, useEffect, useTransition, useOptimistic } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import WishlistToggleButton from '@/components/products/WishlistToggleButton';
import { submitReview, deleteReview } from '@/app/actions/reviews';
import { useCartStore } from '@/store/useCartStore';
import CloudinaryUpload from '@/components/admin/CloudinaryUpload';

export default function ProductClient({ product }) {
  const { data: session, status } = useSession();
  const addItem = useCartStore((state) => state.addItem);

  // Ensure we always have a variant selected if they exist
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );
  
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [viewingImage, setViewingImage] = useState(null);
  const [lightboxData, setLightboxData] = useState(null);
  const [touchStartX, setTouchStartX] = useState(0);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({ 
    rating: product.existingReview?.rating || 5, 
    title: product.existingReview?.title || '', 
    comment: product.existingReview?.comment || '',
    images: product.existingReview?.images || []
  });
  const [isPending, startTransition] = useTransition();

  const [optimisticReviews, dispatchOptimisticReviews] = useOptimistic(
    product.reviews || [],
    (state, action) => {
      if (action.type === 'ADD_OR_UPDATE') {
        const existingIdx = state.findIndex(r => r.id === action.payload.id);
        if (existingIdx !== -1) {
          const newState = [...state];
          newState[existingIdx] = { ...newState[existingIdx], ...action.payload };
          return newState;
        } else {
          return [action.payload, ...state];
        }
      }
      if (action.type === 'DELETE') {
        return state.filter(r => r.id !== action.payload);
      }
      return state;
    }
  );

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    startTransition(async () => {
      const optimisticId = product.existingReview?.id || `temp-${Date.now()}`;
      dispatchOptimisticReviews({ 
        type: 'ADD_OR_UPDATE', 
        payload: { 
          id: optimisticId, 
          rating: reviewForm.rating, 
          title: reviewForm.title, 
          comment: reviewForm.comment, 
          images: reviewForm.images,
          user: { name: session?.user?.name || "Verified Buyer" }, 
          createdAt: new Date().toISOString() 
        } 
      });

      const res = await submitReview(product.id, product.slug, reviewForm);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(product.existingReview ? "Review updated!" : "Review submitted!");
        setIsWritingReview(false);
      }
    });
  };

  const handleReviewDelete = () => {
    startTransition(async () => {
      dispatchOptimisticReviews({ type: 'DELETE', payload: product.existingReview.id });
      const res = await deleteReview(product.existingReview.id, product.slug);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success("Review deleted.");
        setIsWritingReview(false);
        setReviewForm({ rating: 5, title: '', comment: '', images: [] });
      }
    });
  };

  // Calculate Reviews optimistically
  const totalReviews = optimisticReviews.length;
  const averageRating = totalReviews > 0 
    ? (optimisticReviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : 0;
  const option1Values = useMemo(() => {
    if (!product.variants || !product.option1Name) return [];
    return [...new Set(product.variants.map(v => v.option1Value).filter(Boolean))];
  }, [product.variants, product.option1Name]);

  const option2Values = useMemo(() => {
    if (!product.variants || !product.option2Name) return [];
    return [...new Set(product.variants.map(v => v.option2Value).filter(Boolean))];
  }, [product.variants, product.option2Name]);

  const option3Values = useMemo(() => {
    if (!product.variants || !product.option3Name) return [];
    return [...new Set(product.variants.map(v => v.option3Value).filter(Boolean))];
  }, [product.variants, product.option3Name]);

  // Sync viewing image with selected variant
  useEffect(() => {
    if (selectedVariant?.imageUrl) {
      setViewingImage(selectedVariant.imageUrl);
    } else if (product.imageUrl) {
      setViewingImage(product.imageUrl);
    }
  }, [selectedVariant, product.imageUrl]);

  // Lock body scroll and handle keyboard for lightbox
  useEffect(() => {
    if (lightboxData) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setLightboxData(null);
        if (e.key === 'ArrowRight') {
          setLightboxData(prev => ({ ...prev, index: (prev.index + 1) % prev.images.length }));
        }
        if (e.key === 'ArrowLeft') {
          setLightboxData(prev => ({ ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length }));
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [lightboxData]);

  const handleTouchStart = (e) => setTouchStartX(e.changedTouches[0].clientX);
  const handleTouchEnd = (e) => {
    if (!lightboxData) return;
    const touchEndX = e.changedTouches[0].clientX;
    const distance = touchStartX - touchEndX;
    if (distance > 50) {
      setLightboxData(prev => ({ ...prev, index: (prev.index + 1) % prev.images.length }));
    } else if (distance < -50) {
      setLightboxData(prev => ({ ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length }));
    }
  };

  const activePrice = selectedVariant?.price || product.price;
  const activeComparePrice = selectedVariant?.compareAtPrice || product.compareAtPrice;
  const activeInventoryCount = selectedVariant?.inventoryCount ?? product.inventoryCount ?? 10;
  
  const formatPrice = (amount) => amount != null ? `Rs. ${amount.toLocaleString()}` : '';

  // Gather all unique images for the gallery
  const galleryImages = useMemo(() => {
    const images = new Set();
    if (product.imageUrl) images.add(product.imageUrl);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(img => images.add(img));
    }
    if (product.variants) {
      product.variants.forEach(v => {
        if (v.imageUrl) images.add(v.imageUrl);
      });
    }
    return Array.from(images);
  }, [product]);

  return (
    <div className="w-full flex flex-col pb-16">
      <div className="w-full mx-auto px-6 lg:px-16 xl:px-24 flex flex-col lg:flex-row gap-8 lg:gap-20">
      
      {/* LEFT: Image Gallery */}
      <div className="w-full lg:w-[55%] flex flex-col gap-4">
        <div className="w-full aspect-square bg-[#F4F0E8] relative overflow-hidden group">
          {viewingImage ? (
            <img 
              src={viewingImage} 
              alt={product.name}
              onClick={() => {
                const idx = galleryImages.indexOf(viewingImage);
                setLightboxData({ images: galleryImages, index: Math.max(0, idx) });
              }}
              className="absolute inset-0 w-full h-full object-cover mix-blend-multiply transition-transform duration-700 cursor-zoom-in group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-black/5" />
          )}
        </div>
        
        {/* Thumbnails */}
        {galleryImages.length > 1 && (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {galleryImages.map((img, idx) => (
              <button 
                key={idx} 
                onClick={() => setViewingImage(img)}
                className={`flex-shrink-0 w-20 h-24 relative bg-[#F4F0E8] border transition-all ${viewingImage === img ? 'border-[#1A1A1A] opacity-100' : 'border-transparent opacity-50 hover:opacity-100'}`}
              >
                <img src={img} alt={`Gallery ${idx}`} className="absolute inset-0 w-full h-full object-cover mix-blend-multiply" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Product Info */}
      <div className="w-full lg:w-[45%] flex flex-col py-4 lg:pt-0 lg:pb-8">
        <div className="mb-8">
          {product.brand && (
            <span className="font-sans text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A8784] mb-4 block">
              {product.brand}
            </span>
          )}

          {/* Aggregate Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex gap-0.5">
              {/* Empty Stars Background */}
              <div className="flex gap-0.5 text-[#EAE5DF]">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                ))}
              </div>
              {/* Gold Stars Foreground (Clipped) */}
              <div className="absolute top-0 left-0 flex gap-0.5 text-[#D4AF37] overflow-hidden" style={{ width: `${(parseFloat(averageRating) / 5) * 100}%` }}>
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                ))}
              </div>
            </div>
            <span className="font-sans text-[11px] text-[#666666] uppercase tracking-widest">
              {totalReviews > 0 ? `${averageRating} (${totalReviews} Reviews)` : 'No reviews'}
            </span>
          </div>
          <h1 className="font-serif text-3xl md:text-5xl lg:text-6xl text-[#1A1A1A] leading-tight mb-4">
            {product.name}
          </h1>
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <span className="font-sans font-medium text-2xl text-[#1A1A1A] tracking-[0.1em]">
              {formatPrice(activePrice)}
            </span>
            {activeComparePrice && activeComparePrice > activePrice && (
              <span className="font-sans text-lg text-[#CC0000] line-through tracking-wider">
                {formatPrice(activeComparePrice)}
              </span>
            )}
            {activeInventoryCount <= 0 ? (
               <span className="font-sans text-[9px] uppercase tracking-widest text-white ml-2 md:ml-4 bg-black px-3 py-1.5 border border-black rounded-sm shadow-sm">
                 Out of Stock
               </span>
            ) : activeInventoryCount < 10 ? (
               <span className="font-sans text-[9px] uppercase tracking-widest text-[#CC0000] ml-2 md:ml-4 bg-[#FFE5E5] px-3 py-1.5 border border-[#FFD5D5] rounded-sm">
                 Only {activeInventoryCount} left in stock
               </span>
            ) : activeInventoryCount < 15 ? (
               <span className="font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] ml-2 md:ml-4 bg-[#F4F0E8] border border-[#EAE5DF] px-3 py-1.5 rounded-sm">
                 Limited Stock
               </span>
            ) : null}
          </div>
          <p className="font-sans font-light text-[#666666] text-sm md:text-base leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="w-full h-px bg-[#EAE5DF] mb-8"></div>

        {/* Variant Selectors */}
        <div className="flex flex-col gap-8 mb-10">
          {product.option1Name && option1Values.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]">{product.option1Name}</span>
              <div className="flex flex-wrap gap-3">
                {option1Values.map(val => (
                  <button 
                    key={val}
                    onClick={() => {
                      let variant = product.variants.find(v => v.option1Value === val && v.option2Value === selectedVariant?.option2Value && v.option3Value === selectedVariant?.option3Value);
                      if (!variant) variant = product.variants.find(v => v.option1Value === val);
                      if (variant) setSelectedVariant(variant);
                    }}
                    className={`min-w-[3rem] px-4 py-2.5 font-sans text-xs uppercase tracking-widest border transition-colors ${selectedVariant?.option1Value === val ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-[#EAE5DF] text-[#1A1A1A] hover:border-[#1A1A1A]'}`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.option2Name && option2Values.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]">{product.option2Name}</span>
              <div className="flex flex-wrap gap-3">
                {option2Values.map(val => (
                  <button 
                    key={val}
                    onClick={() => {
                      let variant = product.variants.find(v => v.option2Value === val && v.option1Value === selectedVariant?.option1Value && v.option3Value === selectedVariant?.option3Value);
                      if (!variant) variant = product.variants.find(v => v.option2Value === val);
                      if (variant) setSelectedVariant(variant);
                    }}
                    className={`min-w-[3rem] px-4 py-2.5 font-sans text-xs uppercase tracking-widest border transition-colors ${selectedVariant?.option2Value === val ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-[#EAE5DF] text-[#1A1A1A] hover:border-[#1A1A1A]'}`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.option3Name && option3Values.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]">{product.option3Name}</span>
              <div className="flex flex-wrap gap-3">
                {option3Values.map(val => (
                  <button 
                    key={val}
                    onClick={() => {
                      let variant = product.variants.find(v => v.option3Value === val && v.option1Value === selectedVariant?.option1Value && v.option2Value === selectedVariant?.option2Value);
                      if (!variant) variant = product.variants.find(v => v.option3Value === val);
                      if (variant) setSelectedVariant(variant);
                    }}
                    className={`min-w-[3rem] px-4 py-2.5 font-sans text-xs uppercase tracking-widest border transition-colors ${selectedVariant?.option3Value === val ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-[#EAE5DF] text-[#1A1A1A] hover:border-[#1A1A1A]'}`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-12 w-full">
          {/* Quantity */}
          <div className="col-span-1 lg:col-span-4 flex items-center justify-between border border-[#EAE5DF] h-[64px]">
            <button 
              className="w-16 h-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] transition-colors text-2xl"
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
            >-</button>
            <span className="flex-1 text-center font-sans text-base">{quantity}</span>
            <button 
              className="w-16 h-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] transition-colors text-2xl"
              onClick={() => setQuantity(q => q + 1)}
            >+</button>
          </div>
          
          {/* Add to Cart & Wishlist */}
          <div className="col-span-1 lg:col-span-8 flex items-center gap-4 h-[64px]">
            <button 
              onClick={() => addItem({ product, variant: selectedVariant, quantity })}
              disabled={activeInventoryCount <= 0}
              className="flex-1 h-full bg-[#1A1A1A] text-white font-sans text-xs font-medium tracking-[0.2em] uppercase hover:bg-[#3A3532] transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#1A1A1A]"
            >
              {activeInventoryCount <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <WishlistToggleButton 
              productId={product.id} 
              initialIsWishlisted={product.isWishlisted} 
              buttonClassName="w-[64px] h-full shrink-0 border border-[#EAE5DF] flex items-center justify-center bg-white hover:border-[#1A1A1A] transition-colors group"
              iconClassName="w-6 h-6"
            />
          </div>
        </div>

        {/* Specifications Accordion (Dynamic) */}
        <div className="flex flex-col border-t border-[#EAE5DF]">
          <button 
            onClick={() => setActiveTab(activeTab === 'specs' ? '' : 'specs')}
            className="w-full py-6 flex justify-between items-center text-left group"
          >
            <span className="font-sans text-[10px] md:text-xs uppercase tracking-[0.2em] text-[#1A1A1A] group-hover:text-[#8A8784] transition-colors">Product Specifications</span>
            <span className="font-light text-xl text-[#666666] transition-transform duration-300">
              {activeTab === 'specs' ? '−' : '+'}
            </span>
          </button>
          
          <div className={`overflow-hidden transition-all duration-500 ease-in-out ${activeTab === 'specs' ? 'max-h-[500px] opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
            {product.specifications ? (
              <ul className="flex flex-col gap-4">
                {(Array.isArray(product.specifications) 
                  ? product.specifications 
                  : Object.entries(product.specifications).map(([key, value]) => ({ key, value }))
                ).map((spec, i) => (
                  <li key={i} className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-4">
                    <span className="font-sans text-[10px] md:text-[11px] uppercase tracking-widest text-[#8A8784] w-32">{spec.key}</span>
                    <span className="font-sans font-light text-sm text-[#1A1A1A] flex-1">{spec.value}</span>
                  </li>
                ))}
              </ul>
            ) : (
               <div className="font-sans font-light text-sm text-[#666666] italic">
                 No additional specifications available for this product.
               </div>
            )}
          </div>
        </div>

      </div>
      </div>

      {/* FULL WIDTH REVIEWS SECTION */}
      <div className="w-full border-t border-[#EAE5DF] mt-16 md:mt-24 pt-16 md:pt-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-4 md:px-12 flex flex-col lg:flex-row gap-12 lg:gap-24">
          
          {/* Reviews Summary & Form Trigger */}
          <div className="w-full lg:w-[35%] flex flex-col">
            <h2 className="font-serif text-3xl text-[#1A1A1A] mb-6">Customer Reviews</h2>
            
            <div className="flex items-baseline gap-4 mb-8">
              <span className="font-serif text-5xl text-[#1A1A1A]">{averageRating > 0 ? averageRating : '0.0'}</span>
              <div className="flex flex-col">
                <div className="relative flex gap-0.5 mb-1">
                  {/* Empty Stars Background */}
                  <div className="flex gap-0.5 text-[#EAE5DF]">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-4 h-4 fill-current shrink-0" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                    ))}
                  </div>
                  {/* Gold Stars Foreground (Clipped) */}
                  <div className="absolute top-0 left-0 flex gap-0.5 text-[#D4AF37] overflow-hidden" style={{ width: `${(parseFloat(averageRating) / 5) * 100}%` }}>
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-4 h-4 fill-current shrink-0" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                    ))}
                  </div>
                </div>
                <span className="font-sans text-[11px] text-[#666666] uppercase tracking-widest">Based on {totalReviews} Reviews</span>
              </div>
            </div>

            <button 
              onClick={() => {
                if (status !== 'authenticated') {
                  toast.error("Please sign in to leave a review.");
                  return;
                }
                setIsWritingReview(!isWritingReview);
              }}
              className="w-full py-4 border border-[#1A1A1A] text-[#1A1A1A] font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#1A1A1A] hover:text-white transition-colors"
            >
              {isWritingReview ? 'Cancel' : (product.existingReview ? 'Edit Your Review' : 'Write a Review')}
            </button>

            {/* Review Form */}
            {isWritingReview && (
              <form className="mt-8 flex flex-col gap-4 transition-all" onSubmit={handleReviewSubmit}>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-4">
                    <label className="font-sans text-[10px] uppercase tracking-widest text-[#666666]">Rating</label>
                    <span className="font-sans text-[10px] font-medium tracking-widest text-[#1A1A1A]">{reviewForm.rating.toFixed(1)} / 5.0</span>
                  </div>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(star => (
                      <div key={star} className="relative w-8 h-8 md:w-6 md:h-6">
                        {/* Background Empty Star */}
                        <svg className="w-full h-full fill-current text-[#EAE5DF]" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                        
                        {/* Foreground Gold Star */}
                        <div 
                          className="absolute top-0 left-0 h-full overflow-hidden text-[#D4AF37] pointer-events-none" 
                          style={{ width: reviewForm.rating >= star ? '100%' : reviewForm.rating === star - 0.5 ? '50%' : '0%' }}
                        >
                          <svg className="w-8 h-8 md:w-6 md:h-6 fill-current shrink-0" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                        </div>

                        {/* Interactive Click Zones */}
                        <div className="absolute inset-0 flex">
                          <button type="button" className="w-1/2 h-full cursor-pointer hover:bg-black/5 rounded-l-md" onClick={() => setReviewForm({...reviewForm, rating: star - 0.5})}></button>
                          <button type="button" className="w-1/2 h-full cursor-pointer hover:bg-black/5 rounded-r-md" onClick={() => setReviewForm({...reviewForm, rating: star})}></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-sans text-[10px] uppercase tracking-widest text-[#666666]">Title</label>
                  <input type="text" className="w-full border border-[#EAE5DF] px-4 py-3 font-sans text-sm outline-none focus:border-[#1A1A1A] transition-colors bg-transparent" placeholder="Summarize your experience" value={reviewForm.title} onChange={e => setReviewForm({...reviewForm, title: e.target.value})} required />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-sans text-[10px] uppercase tracking-widest text-[#666666]">Review</label>
                  <textarea className="w-full border border-[#EAE5DF] px-4 py-3 font-sans text-sm outline-none focus:border-[#1A1A1A] transition-colors bg-transparent min-h-[120px]" placeholder="What did you like or dislike?" value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})} required></textarea>
                </div>
                
                <div className="flex flex-col gap-2 mt-2">
                  <label className="font-sans text-[10px] uppercase tracking-widest text-[#666666]">Photos (Optional)</label>
                  
                  {reviewForm.images && reviewForm.images.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-2">
                      {reviewForm.images.map((img, idx) => (
                        <div key={idx} className="relative w-20 h-20 bg-[#F4F0E8] border border-[#EAE5DF] rounded-sm overflow-hidden group/img">
                          <img src={img} alt={`Upload ${idx}`} className="w-full h-full object-cover mix-blend-multiply" />
                          <button 
                            type="button"
                            onClick={() => setReviewForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"
                          >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {(!reviewForm.images || reviewForm.images.length < 3) && (
                    <div className="mt-2 mb-4">
                      <CloudinaryUpload 
                        onUploadSuccess={(url) => setReviewForm(prev => ({ ...prev, images: [...(prev.images || []), url] }))} 
                        multiple={true}
                        maxFiles={3 - (reviewForm.images?.length || 0)}
                        text="Add Photos (Up to 3)"
                        folder="ashleys_reviews"
                        className="min-h-[100px] py-4"
                      />
                    </div>
                  )}
                </div>
                <div className="flex gap-4 mt-2">
                  <button type="submit" disabled={isPending} className="flex-1 bg-[#1A1A1A] text-white py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors disabled:opacity-50">
                    {isPending ? 'Saving...' : (product.existingReview ? 'Update Review' : 'Submit Review')}
                  </button>
                  {product.existingReview && (
                    <button type="button" onClick={handleReviewDelete} disabled={isPending} className="w-1/3 border border-[#FF4444]/20 text-[#FF4444] bg-[#FF4444]/5 hover:bg-[#FF4444]/10 py-4 font-sans text-xs uppercase tracking-[0.2em] transition-colors disabled:opacity-50">
                      Delete
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Reviews List */}
          <div className="w-full lg:w-[65%] flex flex-col gap-10">
            {optimisticReviews.length > 0 ? (
              optimisticReviews.map(review => (
                <div key={review.id} className={`flex flex-col gap-3 pb-10 border-b border-[#EAE5DF] last:border-0 transition-opacity ${review.id.toString().startsWith('temp-') ? 'opacity-50' : 'opacity-100'}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} className={`w-3.5 h-3.5 fill-current ${i < review.rating ? 'text-[#D4AF37]' : 'text-[#EAE5DF]'}`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                          ))}
                        </div>
                        <span className="font-sans text-[10px] text-[#1A1A1A] font-medium tracking-widest">{Number(review.rating).toFixed(1)}/5.0</span>
                      </div>
                      <span className="font-sans text-[11px] text-[#1A1A1A] font-medium tracking-widest uppercase">{review.user?.name || "Verified Buyer"}</span>
                    </div>
                    <span className="font-sans text-[10px] text-[#8A8784] tracking-widest uppercase">
                      {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  {review.title && <h4 className="font-serif text-xl text-[#1A1A1A] mt-2">{review.title}</h4>}
                  {review.comment && <p className="font-sans font-light text-sm text-[#3A3532] leading-relaxed">{review.comment}</p>}
                  {review.images && review.images.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-3">
                      {review.images.map((img, idx) => (
                        <div key={idx} className="w-20 h-20 md:w-24 md:h-24 bg-[#F4F0E8] border border-[#EAE5DF] rounded-sm overflow-hidden">
                          <img 
                            src={img} 
                            alt={`Review ${idx}`} 
                            className="w-full h-full object-cover mix-blend-multiply cursor-pointer hover:opacity-80 transition-opacity" 
                            onClick={() => {
                               setLightboxData({ images: review.images, index: idx });
                            }} 
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="w-full flex flex-col items-center justify-center py-16 bg-[#FDFBF7]">
                <span className="font-serif text-2xl text-[#1A1A1A] mb-2">No reviews yet</span>
                <p className="font-sans font-light text-sm text-[#666666]">Be the first to share your thoughts on this product.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Image Lightbox Modal */}
      {lightboxData && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 md:p-12 transition-opacity"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setLightboxData(null)}
        >
          <button 
            onClick={() => setLightboxData(null)}
            className="absolute top-6 right-6 md:top-10 md:right-10 text-white hover:text-[#8A8784] transition-colors z-[110]"
          >
            <svg className="w-8 h-8 md:w-10 md:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
          
          {lightboxData.images.length > 1 && (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); setLightboxData(prev => ({ ...prev, index: (prev.index - 1 + prev.images.length) % prev.images.length })); }}
                className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 text-white hover:text-[#8A8784] transition-colors z-[110] p-2 md:p-4"
              >
                <svg className="w-10 h-10 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M15 19l-7-7 7-7"></path></svg>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); setLightboxData(prev => ({ ...prev, index: (prev.index + 1) % prev.images.length })); }}
                className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 text-white hover:text-[#8A8784] transition-colors z-[110] p-2 md:p-4"
              >
                <svg className="w-10 h-10 md:w-14 md:h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 5l7 7-7 7"></path></svg>
              </button>
              
              <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-[110]">
                {lightboxData.images.map((_, i) => (
                  <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === lightboxData.index ? 'bg-white' : 'bg-white/30'}`} />
                ))}
              </div>
            </>
          )}

          <div className="relative w-full h-full max-w-7xl mx-auto flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img 
              key={lightboxData.index}
              src={lightboxData.images[lightboxData.index]} 
              alt={`Customer Review ${lightboxData.index + 1}`} 
              className="max-w-full max-h-full object-contain shadow-2xl animate-in fade-in duration-300"
            />
          </div>
        </div>
      )}
    </div>
  );
}
