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
        className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={closeQuickView}
      ></div>

      {/* Modal Content */}
      <div className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FDFBF7] shadow-2xl flex flex-col md:flex-row transition-all duration-300 transform ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
        
        {/* Close Button */}
        <button onClick={closeQuickView} className="absolute top-4 right-4 z-10 p-2 text-black hover:opacity-50 transition-opacity bg-white/50 backdrop-blur-md rounded-full">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        {/* Image Side */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#F4F0E8] relative flex-shrink-0">
          <div className="w-full h-64 sm:h-80 md:h-auto md:aspect-[5/4] relative overflow-hidden">
            {activeImage ? (
              <img key={activeImage} src={activeImage} alt={product.name} className="w-full h-full object-cover mix-blend-multiply opacity-90 transition-opacity duration-500 animate-in fade-in" />
            ) : (
              <div className="w-full h-full bg-black/5"></div>
            )}
          </div>
          
          {/* Thumbnails Gallery */}
          {allImages.length > 1 && (
            <div className="flex gap-3 p-6 overflow-x-auto scrollbar-hide border-t border-[#EAE5DF]">
              {allImages.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setActiveImage(img)}
                  className={`flex-none w-16 h-16 bg-[#E6DCCF] relative overflow-hidden transition-all duration-300 ${activeImage === img ? 'border-2 border-black opacity-100 scale-105 shadow-md' : 'border border-transparent opacity-50 hover:opacity-100'}`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover mix-blend-multiply" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Side */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-3">Quick View</span>
          <h2 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] mb-4">{product.name}</h2>
          <div className="flex items-center gap-3 mb-6">
            <p className="font-sans font-medium text-xl text-[#1A1A1A] tracking-[0.1em]">Rs. {Number(currentPrice).toLocaleString()}</p>
            {currentCompareAtPrice && currentCompareAtPrice > currentPrice && (
              <p className="font-sans text-lg text-[#CC0000] line-through tracking-[0.1em]">Rs. {Number(currentCompareAtPrice).toLocaleString()}</p>
            )}
          </div>
          <p className="font-sans font-light text-[#666666] text-sm leading-relaxed mb-8 line-clamp-3">
            {product.description}
          </p>
          
          {/* Variants Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-8 flex flex-col gap-4">
              <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#1A1A1A]">Select Option</span>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v) => {
                  const label = [v.option1Value, v.option2Value, v.option3Value].filter(Boolean).join(" / ") || v.sku;
                  const isSelected = selectedVariant?.id === v.id;
                  return (
                    <button 
                      key={v.id}
                      onClick={() => handleVariantClick(v)}
                      className={`px-5 py-2.5 text-xs font-sans tracking-widest uppercase transition-all duration-300 rounded-sm ${isSelected ? 'border border-black bg-black text-white shadow-md' : 'border border-[#EAE5DF] bg-white text-[#666666] hover:border-black hover:text-black'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4 mt-auto">
            <button 
              onClick={() => {
                addItem({ product, variant: selectedVariant, quantity: 1 });
                closeQuickView();
              }}
              className="w-full bg-[#1A1A1A] text-white py-4 font-sans text-[12px] font-medium tracking-widest hover:bg-[#3A3532] transition-all duration-300 rounded-sm shadow-sm uppercase cursor-pointer"
            >
              Add to Cart {selectedVariant ? `- ${[selectedVariant.option1Value, selectedVariant.option2Value, selectedVariant.option3Value].filter(Boolean).join(" / ")}` : ''}
            </button>
            <Link href={`/product/${product.slug}`} onClick={closeQuickView} className="w-full text-center border border-[#8A8784] text-[#8A8784] py-4 font-sans text-[12px] font-medium tracking-widest hover:bg-[#F4F0E8] transition-all duration-300 rounded-sm uppercase">
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
