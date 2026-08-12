"use client";
import { useState, useMemo, useEffect } from 'react';

export default function ProductClient({ product }) {
  // Ensure we always have a variant selected if they exist
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );
  
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [viewingImage, setViewingImage] = useState(null);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  // Calculate Reviews
  const totalReviews = product.reviews?.length || 0;
  const averageRating = totalReviews > 0 
    ? (product.reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
    : 0;
  // Compute available unique attributes from variants
  const availableColors = useMemo(() => {
    if (!product.variants) return [];
    return [...new Set(product.variants.map(v => v.color).filter(Boolean))];
  }, [product.variants]);

  const availableSizes = useMemo(() => {
    if (!product.variants) return [];
    return [...new Set(product.variants.map(v => v.size).filter(Boolean))];
  }, [product.variants]);

  // Sync viewing image with selected variant
  useEffect(() => {
    if (selectedVariant?.imageUrl) {
      setViewingImage(selectedVariant.imageUrl);
    } else if (product.imageUrl) {
      setViewingImage(product.imageUrl);
    }
  }, [selectedVariant, product.imageUrl]);

  const activePrice = selectedVariant?.price || product.price;
  const activeComparePrice = selectedVariant?.compareAtPrice || product.compareAtPrice;
  
  const formatPrice = (amount) => amount != null ? `Rs. ${amount.toLocaleString()}` : '';

  // Gather all unique images for the gallery
  const galleryImages = useMemo(() => {
    const images = new Set();
    if (product.imageUrl) images.add(product.imageUrl);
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
        <div className="w-full aspect-[4/5] bg-[#F4F0E8] relative overflow-hidden">
          {viewingImage ? (
            <img 
              src={viewingImage} 
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover mix-blend-multiply transition-opacity duration-500"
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
          <div className="flex items-baseline gap-4 mb-6">
            <span className="font-sans font-medium text-2xl text-[#1A1A1A] tracking-[0.1em]">
              {formatPrice(activePrice)}
            </span>
            {activeComparePrice && activeComparePrice > activePrice && (
              <span className="font-sans text-lg text-[#8A8784] line-through tracking-wider">
                {formatPrice(activeComparePrice)}
              </span>
            )}
          </div>
          <p className="font-sans font-light text-[#666666] text-sm md:text-base leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="w-full h-px bg-[#EAE5DF] mb-8"></div>

        {/* Variant Selectors */}
        <div className="flex flex-col gap-8 mb-10">
          {availableColors.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]">Color</span>
              <div className="flex flex-wrap gap-3">
                {availableColors.map(color => (
                  <button 
                    key={color}
                    onClick={() => {
                      const variant = product.variants.find(v => v.color === color);
                      if (variant) setSelectedVariant(variant);
                    }}
                    className={`px-6 py-2.5 font-sans text-[10px] md:text-xs uppercase tracking-widest border transition-colors ${selectedVariant?.color === color ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-[#EAE5DF] text-[#1A1A1A] hover:border-[#1A1A1A]'}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {availableSizes.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#1A1A1A]">Size</span>
              <div className="flex flex-wrap gap-3">
                {availableSizes.map(size => (
                  <button 
                    key={size}
                    onClick={() => {
                      // Try to find a variant matching both the new size and the current color
                      let variant = product.variants.find(v => v.size === size && v.color === selectedVariant?.color);
                      // Fallback to any variant with this size if color match fails
                      if (!variant) variant = product.variants.find(v => v.size === size);
                      if (variant) setSelectedVariant(variant);
                    }}
                    className={`min-w-[3rem] px-4 py-2.5 font-sans text-xs border transition-colors ${selectedVariant?.size === size ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' : 'border-[#EAE5DF] text-[#1A1A1A] hover:border-[#1A1A1A]'}`}
                  >
                    {size}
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
            <button className="flex-1 h-full bg-[#1A1A1A] text-white font-sans text-xs font-medium tracking-[0.2em] uppercase hover:bg-[#3A3532] transition-colors shadow-sm">
              Add to Cart
            </button>
            <button className="w-[64px] h-full shrink-0 border border-[#EAE5DF] flex items-center justify-center text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
            </button>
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
                {Object.entries(product.specifications).map(([key, value]) => (
                  <li key={key} className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-4">
                    <span className="font-sans text-[10px] md:text-[11px] uppercase tracking-widest text-[#8A8784] w-32">{key}</span>
                    <span className="font-sans font-light text-sm text-[#1A1A1A] flex-1">{value}</span>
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
              onClick={() => setIsWritingReview(!isWritingReview)}
              className="w-full py-4 border border-[#1A1A1A] text-[#1A1A1A] font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#1A1A1A] hover:text-white transition-colors"
            >
              {isWritingReview ? 'Cancel' : 'Write a Review'}
            </button>

            {/* Review Form */}
            {isWritingReview && (
              <form className="mt-8 flex flex-col gap-4 transition-all" onSubmit={(e) => { e.preventDefault(); alert('We will wire this up once User Authentication is active!'); }}>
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
                <button type="submit" className="w-full bg-[#1A1A1A] text-white py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-[#3A3532] transition-colors mt-2">
                  Submit Review
                </button>
              </form>
            )}
          </div>

          {/* Reviews List */}
          <div className="w-full lg:w-[65%] flex flex-col gap-10">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map(review => (
                <div key={review.id} className="flex flex-col gap-3 pb-10 border-b border-[#EAE5DF] last:border-0">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} className={`w-3.5 h-3.5 fill-current ${i < review.rating ? 'text-[#D4AF37]' : 'text-[#EAE5DF]'}`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                          ))}
                        </div>
                        <span className="font-sans text-[10px] text-[#1A1A1A] font-medium tracking-widest">{review.rating.toFixed(1)}/5.0</span>
                      </div>
                      <span className="font-sans text-[11px] text-[#1A1A1A] font-medium tracking-widest uppercase">{review.user?.name || "Verified Buyer"}</span>
                    </div>
                    <span className="font-sans text-[10px] text-[#8A8784] tracking-widest uppercase">
                      {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  {review.title && <h4 className="font-serif text-xl text-[#1A1A1A] mt-2">{review.title}</h4>}
                  {review.comment && <p className="font-sans font-light text-sm text-[#3A3532] leading-relaxed">{review.comment}</p>}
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
    </div>
  );
}
