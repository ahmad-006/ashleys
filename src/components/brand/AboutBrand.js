import Link from 'next/link';

export default function AboutBrand() {
  return (
    <section id="brand" className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto w-full scroll-mt-32">
      <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
        
        {/* Left: Brand Image */}
        <div className="w-full lg:w-5/12 aspect-square md:aspect-[4/5] bg-[#F4F0E8] relative overflow-hidden group">
          <div className="absolute inset-0 flex items-center justify-center text-center px-6">
            <span className="text-[#A39B8E] font-sans text-[10px] md:text-xs tracking-[0.2em] uppercase font-light">
              Brand Founder Portrait Placeholder
            </span>
          </div>
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
        </div>

        {/* Right: Brand Story */}
        <div className="w-full lg:w-7/12 flex flex-col space-y-6 md:space-y-8">
          <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl text-[#1A1A1A] leading-tight mb-6 md:mb-8">
            Redefining Modern<br />Lifestyle.
          </h2>
          <p className="text-[#666666] font-sans font-light leading-[1.8] text-sm md:text-base mb-8 md:mb-10 max-w-xl">
            Ashley's was born out of a desire to bridge the gap between high-end luxury and everyday accessibility. We believe that everyone deserves to experience the absolute finest products—across all categories of life—without the traditional markup. Every piece in our collection is a testament to quality, aesthetics, and performance.
          </p>
          <p className="text-[#666666] font-sans font-light leading-[1.8] text-sm md:text-base mb-8 md:mb-10 max-w-xl">
            We operate on a strict "first come, first serve" basis. By producing limited quantities at incredibly competitive prices, we ensure absolute quality control and exclusivity for our community. Once a drop is sold out, it's gone.
          </p>
          
          <div className="pt-4 md:pt-6">
            <Link href="/about" className="inline-block bg-[#3A3532] text-white px-8 md:px-10 py-4 md:py-5 uppercase font-sans text-[10px] md:text-[11px] tracking-[0.25em] hover:bg-[#524A45] transition-all duration-300 w-full sm:w-auto text-center">
              Read Our Story
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
