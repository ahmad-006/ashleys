"use client";
import { useRef, useState } from 'react';
import Link from 'next/link';
import { useQuickView } from '@/context/QuickViewContext';
import WishlistToggleButton from './WishlistToggleButton';
import { useCartStore } from '@/store/useCartStore';

export default function ProductCarousel({ title, products, viewMoreLink = null, theme = 'light' }) {
  const sliderRef = useRef(null);
  const { openQuickView } = useQuickView();
  const addItem = useCartStore((state) => state.addItem);
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const themes = {
    light: {
      bg: "bg-transparent",
      text: "text-[#1A1A1A]",
      subText: "text-[#666666]",
      price: "text-[#3A3532]",
      border: "border-[#EAE5DF]/50",
      btnBorder: "border-[#EAE5DF]",
      btnHover: "hover:bg-[#F4F0E8]",
      btnText: "text-[#3A3532]",
      cardBg: "bg-[#F4F0E8]"
    },
    sand: {
      bg: "bg-[#F0EBE1]",
      text: "text-[#1A1A1A]",
      subText: "text-[#5C574F]",
      price: "text-[#1A1A1A]",
      border: "border-[#E3DCD0]",
      btnBorder: "border-[#D6CEC0]",
      btnHover: "hover:bg-[#E3DCD0]",
      btnText: "text-[#1A1A1A]",
      cardBg: "bg-[#E3DCD0]"
    },
    blush: {
      bg: "bg-[#F5EBE6]",
      text: "text-[#2D2420]",
      subText: "text-[#7A6B65]",
      price: "text-[#2D2420]",
      border: "border-[#E8DFD9]",
      btnBorder: "border-[#DBCFC7]",
      btnHover: "hover:bg-[#E8DFD9]",
      btnText: "text-[#2D2420]",
      cardBg: "bg-[#E8DFD9]"
    },
    mist: {
      bg: "bg-[#E8ECEE]",
      text: "text-[#1C262B]",
      subText: "text-[#5B6D75]",
      price: "text-[#1C262B]",
      border: "border-[#D9E0E3]",
      btnBorder: "border-[#C5D0D5]",
      btnHover: "hover:bg-[#D9E0E3]",
      btnText: "text-[#1C262B]",
      cardBg: "bg-[#D9E0E3]"
    }
  };

  const t = themes[theme];

  const handleMouseDown = (e) => {
    setIsDown(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDown(false);
  const handleMouseUp = () => setIsDown(false);
  const handleMouseMove = (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    sliderRef.current.scrollLeft = scrollLeft - (x - startX) * 2;
  };

  const slideLeft = () => {
    if (sliderRef.current && sliderRef.current.firstElementChild) {
      const cardWidth = sliderRef.current.firstElementChild.offsetWidth + 24; // exact card width + gap
      sliderRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    }
  };
  const slideRight = () => {
    if (sliderRef.current && sliderRef.current.firstElementChild) {
      const cardWidth = sliderRef.current.firstElementChild.offsetWidth + 24;
      sliderRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
    }
  };

  return (
    <section className={`w-full py-8 md:py-10 ${t.bg} ${t.border} border-b last:border-0 transition-colors duration-500`}>
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 mb-8 flex justify-between items-end">
        <h2 className={`font-serif text-3xl md:text-5xl ${t.text}`}>{title}</h2>
        {viewMoreLink && (
          <div className="flex items-center gap-6">
            <Link href={viewMoreLink} className={`hidden md:block text-[10px] uppercase tracking-[0.25em] ${t.subText} hover:${t.text} transition-colors pb-1 border-b border-transparent hover:border-current`}>
              View All
            </Link>
            <div className="flex gap-2">
              <button onClick={slideLeft} className={`w-10 h-10 border ${t.btnBorder} flex items-center justify-center rounded-full ${t.btnHover} transition-colors ${t.btnText}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 19.5L8.25 12l7.5-7.5"></path></svg>
              </button>
              <button onClick={slideRight} className={`w-10 h-10 border ${t.btnBorder} flex items-center justify-center rounded-full ${t.btnHover} transition-colors ${t.btnText}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div 
          ref={sliderRef}
          className="w-full overflow-x-auto scrollbar-hide snap-x snap-mandatory flex gap-6 md:gap-8 pb-8 cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
        >
          {products.map((product) => (
            <div 
              key={product.id}
              className="flex-none w-[280px] md:w-[350px] flex flex-col group cursor-pointer relative"
            >
              {/* Image */}
              <div className="w-full aspect-[5/4] bg-[#F4F0E8] mb-6 relative overflow-hidden" onClick={() => openQuickView(product)}>
                {product.imageUrl ? (
                  <>
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className={`w-full h-full object-cover mix-blend-multiply opacity-90 transition-all duration-700 group-hover:scale-105 ${product.variants && product.variants.some(v => v.imageUrl) ? 'group-hover:opacity-0' : ''}`} 
                    />
                    {product.variants && product.variants.some(v => v.imageUrl) && (
                      <img 
                        src={product.variants.find(v => v.imageUrl).imageUrl} 
                        alt={`${product.name} Alternate`} 
                        className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-0 transition-all duration-700 group-hover:opacity-90 group-hover:scale-105 z-10" 
                      />
                    )}
                  </>
                ) : (
                  <div className="w-full h-full bg-black/0 group-hover:bg-black/5 transition-colors duration-500"></div>
                )}
                
                {/* Stock Badge */}
                {product.inventoryCount <= 0 ? (
                  <div className="absolute top-4 left-4 bg-black/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-white border border-black rounded-sm z-20 shadow-sm">
                    Out of Stock
                  </div>
                ) : product.inventoryCount < 10 ? (
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-[#CC0000] border border-[#FFE5E5] rounded-sm z-20 shadow-sm">
                    Only {product.inventoryCount} in stock
                  </div>
                ) : product.inventoryCount < 15 ? (
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] border border-[#EAE5DF] rounded-sm z-20 shadow-sm">
                    Limited Stock
                  </div>
                ) : null}

                {/* Hover Icons (Bottom Center) */}
                <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all duration-300 transform md:translate-y-4 group-hover:translate-y-0 z-30">
                  {/* Wishlist Button */}
                  <div onClick={(e) => e.stopPropagation()}>
                    <WishlistToggleButton 
                      productId={product.id} 
                      initialIsWishlisted={product.isWishlisted}
                      buttonClassName="w-10 h-10 md:w-11 md:h-11 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm group"
                      iconClassName="w-4 h-4 md:w-5 md:h-5"
                    />
                  </div>
                  {/* Quick View Button */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      openQuickView(product);
                    }}
                    className="w-10 h-10 md:w-11 md:h-11 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm"
                    title="Quick View"
                  >
                    <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  </button>
                </div>
              </div>

              {/* Text Content */}
              <Link href={`/product/${product.slug}`} className="flex flex-col text-center items-center">
                <div className="flex items-center gap-1.5 mb-2">
                  <svg className={`w-2.5 h-2.5 ${theme === 'dark' ? 'text-white' : 'text-[#1A1A1A]'} fill-current`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                  <span className={`font-sans text-[8px] uppercase tracking-widest ${theme === 'dark' ? 'text-gray-400' : 'text-[#666666]'}`}>
                    {product.totalReviews > 0 ? `${product.averageRating} (${product.totalReviews})` : 'No reviews'}
                  </span>
                </div>
                <h3 className={`font-sans text-xs md:text-sm uppercase tracking-[0.2em] mb-2 ${theme === 'dark' ? 'text-white' : 'text-[#1A1A1A]'} group-hover:opacity-50 transition-opacity`}>
                  {product.name}
                </h3>
                <p className={`font-serif text-xs md:text-sm italic ${theme === 'dark' ? 'text-gray-400' : 'text-[#666666]'} line-clamp-1 mb-2 max-w-[90%] mx-auto`}>
                  {product.description}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <p className={`font-sans font-medium text-sm md:text-base tracking-[0.1em] ${theme === 'dark' ? 'text-white' : 'text-[#1A1A1A]'}`}>
                    Rs. {Number(product.price).toLocaleString()}
                  </p>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <p className="font-sans text-xs md:text-sm text-[#CC0000] line-through tracking-[0.1em]">
                      Rs. {Number(product.compareAtPrice).toLocaleString()}
                    </p>
                  )}
                </div>
                {(!product.variants || product.variants.length === 0) ? (
                  <button 
                    onClick={(e) => {
                      e.preventDefault(); e.stopPropagation();
                      addItem({ product, quantity: 1 });
                    }}
                    disabled={product.inventoryCount <= 0}
                    className={`mt-4 w-[80%] border ${t.btnBorder} ${t.text} py-2 font-sans text-[9px] uppercase tracking-widest ${t.btnHover} transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent`}
                  >
                    {product.inventoryCount <= 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                ) : (
                  <button 
                    onClick={(e) => {
                      e.preventDefault(); e.stopPropagation();
                      openQuickView(product);
                    }}
                    className={`mt-4 w-[80%] border ${t.btnBorder} ${t.text} py-2 font-sans text-[9px] uppercase tracking-widest ${t.btnHover} transition-colors`}
                  >
                    Select Options
                  </button>
                )}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
