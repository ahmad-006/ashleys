"use client";
import Link from 'next/link';
import { useQuickView } from '@/context/QuickViewContext';
import WishlistToggleButton from './WishlistToggleButton';
import { useCartStore } from '@/store/useCartStore';

export default function ProductGrid({ title, products, subtitle }) {
  const { openQuickView } = useQuickView();
  const addItem = useCartStore((state) => state.addItem);

  return (
    <section className="w-full py-6 md:py-12 bg-transparent">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col items-center">
        
        <div className="text-center mb-6 md:mb-12">
          <h2 className="font-serif text-3xl md:text-5xl text-[#1A1A1A]">{title}</h2>
          {subtitle && (
            <p className="font-sans text-[10px] md:text-xs uppercase tracking-[0.2em] text-[#666666] mt-3">{subtitle}</p>
          )}
        </div>
        
        <div className="w-full flex flex-col gap-10 md:gap-20 max-w-6xl mx-auto">
          {products.map((product, index) => {
            const isEven = index % 2 === 0;
            return (
              <div key={product.id} className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-20 ${!isEven ? 'lg:flex-row-reverse' : ''}`}>
                
                {/* Image Side */}
                <div className="w-full lg:w-1/2 aspect-[5/4] bg-[#F4F0E8] relative overflow-hidden group cursor-pointer" onClick={() => openQuickView(product)}>
                  {product.imageUrl ? (
                    <>
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className={`w-full h-full object-cover opacity-90 mix-blend-multiply transition-all duration-700 group-hover:scale-105 ${product.variants && product.variants.some(v => v.imageUrl) ? 'group-hover:opacity-0' : ''}`} 
                      />
                      {product.variants && product.variants.some(v => v.imageUrl) && (
                        <img 
                          src={product.variants.find(v => v.imageUrl).imageUrl} 
                          alt={`${product.name} Alternate`} 
                          className="absolute inset-0 w-full h-full object-cover opacity-0 mix-blend-multiply transition-all duration-700 group-hover:opacity-90 group-hover:scale-105 z-10" 
                        />
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-black/5"></div>
                  )}

                  {/* Stock Badge */}
                  {product.inventoryCount < 10 ? (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-[#CC0000] border border-[#FFE5E5] rounded-sm z-20 shadow-sm">
                      Only {product.inventoryCount} in stock
                    </div>
                  ) : product.inventoryCount < 15 ? (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] border border-[#EAE5DF] rounded-sm z-20 shadow-sm">
                      Limited Stock
                    </div>
                  ) : null}
                  
                  {/* Hover Icons (Bottom Center) */}
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-all duration-300 transform lg:translate-y-4 group-hover:translate-y-0 z-30">
                    {/* Wishlist Button */}
                    <div onClick={(e) => e.stopPropagation()}>
                      <WishlistToggleButton 
                        productId={product.id} 
                        initialIsWishlisted={product.isWishlisted}
                        buttonClassName="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm group"
                        iconClassName="w-4 h-4 lg:w-5 lg:h-5" 
                      />
                    </div>
                    {/* Quick View Button */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openQuickView(product);
                      }}
                      className="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm"
                      title="Quick View"
                    >
                      <svg className="w-4 h-4 lg:w-5 lg:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                {/* Text Side */}
                <div className="w-full lg:w-1/2 flex flex-col justify-center items-center lg:items-start text-center lg:text-left px-4 lg:px-12">
                  <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-3">Featured Piece</span>
                  <div className="flex items-center gap-1.5 mb-3">
                    <svg className="w-3 h-3 text-[#1A1A1A] fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                    <span className="font-sans text-[9px] uppercase tracking-widest text-[#666666]">
                      {product.totalReviews > 0 ? `${product.averageRating} (${product.totalReviews} Reviews)` : 'No reviews'}
                    </span>
                  </div>
                  
                  <Link href={`/product/${product.slug}`} className="group flex flex-col items-center lg:items-start mb-4">
                    <h3 className="font-serif text-3xl md:text-5xl text-[#1A1A1A] mb-3 leading-tight group-hover:text-[#8A8784] transition-colors">{product.name}</h3>
                    <p className="font-sans font-light text-[#666666] text-sm md:text-base leading-relaxed line-clamp-3 max-w-md">
                      {product.description}
                    </p>
                  </Link>
                  
                  <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
                    <p className="font-sans font-medium text-lg md:text-xl text-[#1A1A1A] tracking-[0.1em]">
                      Rs. {Number(product.price).toLocaleString()}
                    </p>
                    {product.compareAtPrice && product.compareAtPrice > product.price && (
                      <p className="font-sans text-base md:text-lg text-[#CC0000] line-through tracking-[0.1em]">
                        Rs. {Number(product.compareAtPrice).toLocaleString()}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
                    <Link href={`/product/${product.slug}`} className="bg-[#8A8784] text-white px-8 py-3.5 font-sans text-[11px] font-medium tracking-widest hover:bg-[#73706D] transition-colors rounded-sm inline-block shadow-sm">
                      View Details
                    </Link>
                    {(!product.variants || product.variants.length === 0) ? (
                      <button 
                        onClick={(e) => {
                          e.preventDefault(); e.stopPropagation();
                          addItem({ product, quantity: 1 });
                        }}
                        className="border border-[#8A8784] text-[#8A8784] px-8 py-3.5 font-sans text-[11px] font-medium tracking-widest hover:bg-[#F4F0E8] transition-colors rounded-sm shadow-sm"
                      >
                        Add to Cart
                      </button>
                    ) : (
                      <button 
                        onClick={(e) => {
                          e.preventDefault(); e.stopPropagation();
                          openQuickView(product);
                        }}
                        className="border border-[#8A8784] text-[#8A8784] px-8 py-3.5 font-sans text-[11px] font-medium tracking-widest hover:bg-[#F4F0E8] transition-colors rounded-sm shadow-sm"
                      >
                        Select Options
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
