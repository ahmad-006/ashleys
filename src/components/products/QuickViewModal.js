"use client";
import { useQuickView } from '@/context/QuickViewContext';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/useCartStore';

export default function QuickViewModal() {
  const { isOpen, product, closeQuickView } = useQuickView();
  const [isRendered, setIsRendered] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const addItem = useCartStore((state) => state.addItem);

  // Reset state when product changes
  useEffect(() => {
    if (product) {
      if (product.variants && product.variants.length > 0) {
        const defaultVariant = product.variants[0];
        setSelectedVariant(defaultVariant);
        setActiveImage(defaultVariant.imageUrl || product.imageUrl);
      } else {
        setSelectedVariant(null);
        setActiveImage(product.imageUrl);
      }
    }
  }, [product]);

  // Handle escape key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeQuickView();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, closeQuickView]);

  // Delay unmounting for animation
  useEffect(() => {
    if (isOpen) setIsRendered(true);
    else {
      const timer = setTimeout(() => setIsRendered(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isRendered || !product) return null;

  const currentPrice = selectedVariant?.price || product.price;
  const currentCompareAtPrice = selectedVariant?.compareAtPrice || product.compareAtPrice;
  
  // Gather all unique images for the gallery
  const allImages = [];
  if (product.imageUrl) allImages.push(product.imageUrl);
  if (product.images && Array.isArray(product.images)) {
    product.images.forEach(img => {
      if (!allImages.includes(img)) allImages.push(img);
    });
  }
  if (product.variants) {
    product.variants.forEach(v => {
      if (v.imageUrl && !allImages.includes(v.imageUrl)) {
        allImages.push(v.imageUrl);
      }
    });
  }

  const handleVariantClick = (variant) => {
    setSelectedVariant(variant);
    if (variant.imageUrl) {
      setActiveImage(variant.imageUrl);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-[#16130F]/70 backdrop-blur-xs transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={closeQuickView}
      ></div>

      {/* Modal Content */}
      <div className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F7F3EC] border border-[#DDD5C5] shadow-2xl flex flex-col md:flex-row transition-all duration-300 transform ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
        
        {/* Close Button */}
        <button 
          onClick={closeQuickView} 
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center text-[#16130F] hover:bg-[#EFE9DE] transition-colors border border-[#DDD5C5] bg-[#F7F3EC]/90"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        {/* Image Side: Exact 4:5 Portrait Ratio */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#EFE9DE] border-b md:border-b-0 md:border-r border-[#DDD5C5] relative flex-shrink-0">
          <div className="w-full aspect-[4/5] relative overflow-hidden">
            {activeImage ? (
              <img 
                key={activeImage} 
                src={activeImage} 
                alt={product.name} 
                className="w-full h-full object-cover transition-opacity duration-500 animate-in fade-in" 
              />
            ) : (
              <div className="w-full h-full bg-[#E6DFD0]"></div>
            )}
          </div>
          
          {/* Thumbnails Gallery (4:5 mini cards) */}
          {allImages.length > 1 && (
            <div className="flex gap-2.5 p-4 overflow-x-auto scrollbar-hide border-t border-[#DDD5C5] bg-[#F7F3EC]">
              {allImages.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setActiveImage(img)}
                  className={`flex-none w-14 aspect-[4/5] bg-[#EFE9DE] relative overflow-hidden transition-all duration-200 ${activeImage === img ? 'border-2 border-[#16130F] opacity-100' : 'border border-[#DDD5C5] opacity-60 hover:opacity-100'}`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Side */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#7F5F33] font-semibold mb-2 block">
            Lot Inspection · {product.brand || "Atelier"}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#16130F] font-normal tracking-tight mb-3">
            {product.name}
          </h2>
          <div className="flex items-baseline gap-3 mb-4">
            <p className="font-serif text-2xl text-[#16130F] tabular-nums font-semibold">
              Rs. {Number(currentPrice).toLocaleString("en-PK")}
            </p>
            {currentCompareAtPrice && currentCompareAtPrice > currentPrice && (
              <p className="font-mono text-sm text-[#A8231B] line-through tabular-nums">
                Rs. {Number(currentCompareAtPrice).toLocaleString("en-PK")}
              </p>
            )}
          </div>
          <p className="font-sans font-light text-[#4F4A42] text-xs sm:text-sm leading-relaxed mb-6 line-clamp-3">
            {product.description}
          </p>
          
          {/* Variants Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-6 flex flex-col gap-2.5">
              <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#16130F] font-semibold">
                Select Specification
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const label = [v.option1Value, v.option2Value, v.option3Value].filter(Boolean).join(" / ") || v.sku;
                  const isSelected = selectedVariant?.id === v.id;
                  return (
                    <button 
                      key={v.id}
                      onClick={() => handleVariantClick(v)}
                      className={`px-4 py-2 text-xs font-mono tracking-wider uppercase transition-all duration-200 ${isSelected ? 'border border-[#16130F] bg-[#16130F] text-[#F7F3EC]' : 'border border-[#DDD5C5] bg-white text-[#4F4A42] hover:border-[#16130F] hover:text-[#16130F]'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-[#DDD5C5]">
            <button 
              onClick={() => {
                addItem({ product, variant: selectedVariant, quantity: 1 });
                closeQuickView();
              }}
              className="w-full h-[52px] bg-[#16130F] text-[#F7F3EC] font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4F4A42] transition-colors cursor-pointer"
            >
              Add to Bag {selectedVariant ? `— ${[selectedVariant.option1Value, selectedVariant.option2Value, selectedVariant.option3Value].filter(Boolean).join(" · ")}` : ''}
            </button>
            <Link 
              href={`/product/${product.slug}`} 
              onClick={closeQuickView} 
              className="w-full h-[44px] flex items-center justify-center border border-[#16130F] text-[#16130F] font-sans text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#EFE9DE] transition-colors"
            >
              Examine Full Catalogue Lot →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
