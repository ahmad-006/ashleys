"use client";
import Link from 'next/link';
import { useQuickView } from '@/context/QuickViewContext';

export default function ProductGrid({ title, products, subtitle }) {
  const { openQuickView } = useQuickView();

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
                  
                  {/* Hover Icons (Bottom Center) */}
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-all duration-300 transform lg:translate-y-4 group-hover:translate-y-0 z-30">
                    {/* Wishlist Button */}
                    <button 
                      className="w-10 h-10 lg:w-12 lg:h-12 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm" 
                      onClick={(e) => e.stopPropagation()}
                      title="Add to Wishlist"
                    >
                      <svg className="w-4 h-4 lg:w-5 lg:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                    </button>
                    {/* Quick View Button */}
                    <button 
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
                  
                  <p className="font-sans font-medium text-lg md:text-xl text-[#1A1A1A] tracking-[0.1em] mb-6">{product.price}</p>
                  
                  <Link href={`/product/${product.slug}`} className="bg-[#8A8784] text-white px-8 py-3.5 font-sans text-[11px] font-medium tracking-widest hover:bg-[#73706D] transition-colors rounded-sm inline-block shadow-sm">
                    View Details
                  </Link>
                </div>

              </div>
            );
          })}
          
          {/* Anticipation Teaser */}
          {products.length < 10 && (
            <div className="mt-16 md:mt-24 max-w-2xl mx-auto text-center flex flex-col items-center px-6">
              <div className="w-px h-10 md:h-16 bg-[#EAE5DF] mb-8"></div>
              <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#8A8784] mb-4">Ashley's Promise</span>
              <p className="font-serif text-lg md:text-2xl text-[#1A1A1A] italic leading-relaxed">
                "We are actively sourcing exclusive new imports globally. Check back soon for expanded collections."
              </p>
            </div>
          )}
          
        </div>
      </div>
    </section>
  );
}
