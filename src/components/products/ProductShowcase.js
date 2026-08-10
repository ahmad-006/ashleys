export default function ProductShowcase({ products }) {
  const isLimitedDrop = products.length <= 3;

  if (isLimitedDrop) {
    return (
      <section className="flex flex-col space-y-32 py-24 px-6 md:px-12 max-w-[1400px] mx-auto w-full">
        {products.map((product, index) => (
          <div key={product.id} className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-16 lg:gap-24`}>
            
            {/* Massive Product Image Area */}
            <div className="w-full lg:w-1/2 aspect-[4/5] bg-[#F4F1ED] flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
              <span className="text-[#A39B8E] font-sans text-xs tracking-[0.2em] uppercase font-light">Product Photography Placeholder</span>
            </div>
            
            {/* Rich Product Details */}
            <div className="w-full lg:w-1/2 flex flex-col space-y-8">
              <div className="w-fit">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#1A1A1A] font-sans border border-[#1A1A1A] px-4 py-2">
                  Limited Allocation
                </span>
              </div>
              
              <div className="space-y-4">
                <h2 className="text-5xl lg:text-6xl font-serif text-[#1A1A1A] leading-tight tracking-tight">{product.name}</h2>
                <div className="text-xl font-sans font-light text-[#1A1A1A]">{product.price}</div>
              </div>
              
              <p className="text-[#666666] font-sans font-light leading-[1.8] text-[15px] max-w-md">
                {product.description}
              </p>
              
              <button className="bg-[#1A1A1A] text-white px-10 py-5 uppercase font-sans text-[11px] tracking-[0.25em] hover:bg-[#333333] transition-all duration-300 w-full md:w-auto">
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
    <section className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto w-full">
      <h2 className="text-4xl font-serif mb-16 text-center text-[#1A1A1A]">The Full Collection</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16">
        {products.map((product) => (
          <div key={product.id} className="group cursor-pointer flex flex-col items-center text-center">
            <div className="w-full aspect-[3/4] bg-[#F4F1ED] mb-6 overflow-hidden">
               <div className="w-full h-full bg-black/0 group-hover:bg-black/5 transition-colors duration-500"></div>
            </div>
            <h3 className="font-serif text-lg text-[#1A1A1A]">{product.name}</h3>
            <p className="text-[#666666] font-sans font-light text-sm mt-2">{product.price}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
