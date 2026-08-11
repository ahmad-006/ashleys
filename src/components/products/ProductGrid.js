"use client";
import Link from 'next/link';
import { useQuickView } from '@/context/QuickViewContext';

export default function ProductGrid({ title, products }) {
  const { openQuickView } = useQuickView();

  return (
    <section className="w-full py-12 md:py-20 bg-transparent">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col items-center">
        <h2 className="font-serif text-4xl md:text-5xl text-[#1A1A1A] mb-12 text-center">{title}</h2>
        
        <div className="w-full flex flex-col gap-16 md:gap-32 max-w-6xl mx-auto mt-8">
          {products.map((product, index) => {
            const isEven = index % 2 === 0;
            return (
              <div key={product.id} className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 ${!isEven ? 'md:flex-row-reverse' : ''}`}>
                
                {/* Image Side */}
                <div className="w-full md:w-1/2 aspect-[5/4] bg-[#F4F0E8] relative overflow-hidden group cursor-pointer" onClick={() => openQuickView(product)}>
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
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all duration-300 transform md:translate-y-4 group-hover:translate-y-0 z-30">
                    {/* Wishlist Button */}
                    <button 
                      className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm" 
                      onClick={(e) => e.stopPropagation()}
                      title="Add to Wishlist"
                    >
                      <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                    </button>
                    {/* Quick View Button */}
                    <button 
                      className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F4F0E8] hover:text-black hover:scale-105 transition-all shadow-sm"
                      title="Quick View"
                    >
                      <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                {/* Text Side */}
                <div className="w-full md:w-1/2 flex flex-col justify-center items-center md:items-start text-center md:text-left px-4 md:px-12">
                  <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-4">Featured Piece</span>
                  <h3 className="font-serif text-3xl md:text-5xl text-[#1A1A1A] mb-6 leading-tight">{product.name}</h3>
                  <p className="font-sans font-light text-[#666666] text-sm md:text-base leading-relaxed mb-8 max-w-md">
                    {product.description}
                  </p>
                  <p className="font-sans text-lg text-[#1A1A1A] tracking-wider mb-8">{product.price}</p>
                  
                  <Link href={`/product/${product.slug}`} className="bg-[#8A8784] text-white px-8 py-3.5 font-sans text-[11px] font-medium tracking-widest hover:bg-[#73706D] transition-colors rounded-sm inline-block shadow-sm">
                    View Details
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
