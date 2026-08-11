"use client";
import { useQuickView } from '@/context/QuickViewContext';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function QuickViewModal() {
  const { isOpen, product, closeQuickView } = useQuickView();
  const [isRendered, setIsRendered] = useState(false);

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
        <div className="w-full md:w-1/2 h-64 sm:h-80 md:h-auto md:aspect-[5/4] bg-[#F4F0E8] relative flex-shrink-0">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover mix-blend-multiply opacity-90" />
          ) : (
            <div className="w-full h-full bg-black/5"></div>
          )}
        </div>

        {/* Info Side */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-3">Quick View</span>
          <h2 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] mb-4">{product.name}</h2>
          <p className="font-sans text-lg text-[#1A1A1A] tracking-wide mb-6">{product.price}</p>
          <p className="font-sans font-light text-[#666666] text-sm leading-relaxed mb-8 line-clamp-3">
            {product.description}
          </p>
          
          <div className="flex flex-col gap-4 mt-auto">
            <button className="w-full bg-[#8A8784] text-white py-3.5 font-sans text-[12px] font-medium tracking-widest hover:bg-[#73706D] transition-colors rounded-sm shadow-sm">
              Add to Cart
            </button>
            <Link href={`/product/${product.slug}`} onClick={closeQuickView} className="w-full text-center border border-[#8A8784] text-[#8A8784] py-3.5 font-sans text-[12px] font-medium tracking-widest hover:bg-[#F4F0E8] transition-colors rounded-sm">
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
