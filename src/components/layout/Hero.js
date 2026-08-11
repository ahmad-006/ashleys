import Link from 'next/link';

export default function Hero() {
  return (
    <section className="w-full relative h-[75vh] md:h-[85vh] bg-[#F4F0E8] flex items-center justify-center overflow-hidden">
      {/* Absolute Image Background / Placeholder */}
      <div className="absolute inset-0 z-0 flex items-center justify-center text-center">
        <span className="text-[#A39B8E] font-sans text-[10px] md:text-xs tracking-[0.2em] uppercase font-light">
          Atmospheric Hero Image Placeholder
        </span>
        {/* Subtle overlay to ensure text readability when a real image is added */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FDFBF7]/30 to-transparent"></div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto mt-12 md:mt-0">
        <span className="text-[#A39B8E] font-sans text-[10px] uppercase tracking-[0.3em] mb-6">
          The Premiere Collection
        </span>
        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-[#1A1A1A] leading-[1.05] mb-6 tracking-tight">
          Curated for the <br className="hidden md:block"/> Modern Life.
        </h1>
        <p className="font-sans text-sm md:text-base text-[#666666] font-light max-w-lg mb-10 leading-relaxed">
          Discover a meticulously sourced collection of high-performance goods designed to elevate your everyday routines without the traditional luxury markup.
        </p>
        <Link href="#collection" className="bg-[#3A3532] text-white px-10 py-5 uppercase font-sans text-[10px] tracking-[0.25em] hover:bg-[#524A45] transition-all duration-300">
          Explore Collection
        </Link>
      </div>
    </section>
  );
}
