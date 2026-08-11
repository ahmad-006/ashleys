import Link from 'next/link';

export default function ProductGrid({ title, products }) {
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
                <Link href={`/product/${product.slug}`} className="w-full md:w-1/2 aspect-[4/5] bg-[#F4F0E8] relative overflow-hidden group">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover opacity-90 mix-blend-multiply transition-all duration-1000 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full bg-black/5"></div>
                  )}
                </Link>

                {/* Text Side */}
                <div className="w-full md:w-1/2 flex flex-col justify-center items-center md:items-start text-center md:text-left px-4 md:px-12">
                  <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-4">Featured Piece</span>
                  <h3 className="font-serif text-3xl md:text-5xl text-[#1A1A1A] mb-6 leading-tight">{product.name}</h3>
                  <p className="font-sans font-light text-[#666666] text-sm md:text-base leading-relaxed mb-8 max-w-md">
                    {product.description}
                  </p>
                  <p className="font-sans text-lg text-[#1A1A1A] tracking-wider mb-8">{product.price}</p>
                  
                  <Link href={`/product/${product.slug}`} className="border border-[#1A1A1A] text-[#1A1A1A] px-8 py-4 uppercase font-sans text-[10px] tracking-[0.2em] hover:bg-[#1A1A1A] hover:text-white transition-all duration-300">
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
