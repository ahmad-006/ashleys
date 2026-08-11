export default function ProductShowcase({ products }) {
  const isLimitedDrop = products.length <= 3;

  if (isLimitedDrop) {
    return (
      <section className="flex flex-col space-y-20 md:space-y-32 py-12 md:py-24 px-4 sm:px-8 lg:px-12 max-w-[1400px] mx-auto w-full">
        {products.map((product, index) => (
          <div key={product.id} className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-10 lg:gap-24`}>
            
            {/* Massive Product Image Area */}
            <div className="w-full lg:w-1/2 aspect-[4/5] bg-[#F4F0E8] flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
              <span className="text-[#A39B8E] font-sans text-[10px] md:text-xs tracking-[0.2em] uppercase font-light text-center px-4">
                Product Photography Placeholder
              </span>
            </div>
            
            {/* Rich Product Details */}
            <div className="w-full lg:w-1/2 flex flex-col space-y-6 md:space-y-8 items-center text-center lg:items-start lg:text-left">
              <div className="w-fit">
                <span className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] text-[#9A8C78] font-sans border border-[#9A8C78] px-3 py-1.5 md:px-4 md:py-2 whitespace-nowrap">
                  Limited Allocation
                </span>
              </div>
              
              <div className="space-y-3 md:space-y-4">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-[#1A1A1A] leading-tight tracking-tight break-words">
                  {product.name}
                </h2>
                <div className="text-lg md:text-xl font-sans font-light text-[#1A1A1A]">{product.price}</div>
              </div>
              
              <p className="text-[#666666] font-sans font-light leading-[1.8] text-sm md:text-[15px] max-w-md">
                {product.description}
              </p>
              
              <button className="bg-[#3A3532] text-white px-8 md:px-10 py-4 md:py-5 uppercase font-sans text-[10px] md:text-[11px] tracking-[0.25em] hover:bg-[#524A45] transition-all duration-300 w-full sm:w-auto">
                Add to Bag
              </button>
            </div>
          </div>
        ))}
      </section>
    );
  }

  // Fallback Grid Layout
  return (
    <section className="py-16 md:py-24 px-4 sm:px-8 lg:px-12 max-w-[1400px] mx-auto w-full">
      <h2 className="text-3xl md:text-4xl font-serif mb-12 md:mb-16 text-center text-[#1A1A1A]">The Full Collection</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 md:gap-y-16">
        {products.map((product) => (
          <div key={product.id} className="group cursor-pointer flex flex-col items-center text-center">
            <div className="w-full aspect-[3/4] bg-[#F4F0E8] mb-4 md:mb-6 overflow-hidden">
               <div className="w-full h-full bg-black/0 group-hover:bg-black/5 transition-colors duration-500"></div>
            </div>
            <h3 className="font-serif text-base md:text-lg text-[#1A1A1A]">{product.name}</h3>
            <p className="text-[#666666] font-sans font-light text-xs md:text-sm mt-1.5 md:mt-2">{product.price}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
