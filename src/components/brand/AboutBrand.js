import Link from 'next/link';

export default function AboutBrand() {
  return (
    <section id="brand" className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto w-full scroll-mt-32">
      <div className="w-full border-t border-[#EAE5DF] mb-16 pt-16 text-center">
        <h2 className="font-sans text-[11px] md:text-xs uppercase tracking-[0.3em] text-[#666666]">About The Brand</h2>
      </div>
      <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
        
        {/* Left: Brand Image */}
        <div className="w-full lg:w-5/12 relative group flex items-center justify-center">
          <img src="/logo.png" alt="Ashley's Brand" className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-105" />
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
            <Link href="/about" className="inline-block bg-[#8A8784] text-white px-8 md:px-10 py-4 md:py-5 uppercase font-sans text-[10px] md:text-[11px] tracking-[0.25em] hover:bg-[#73706D] transition-all duration-300 w-full sm:w-auto text-center rounded-sm shadow-sm">
              Read Our Story
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
