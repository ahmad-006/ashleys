import Link from 'next/link';
import Image from 'next/image';

export default function CategoryGrid({ title, categories = [], hideViewAll = false }) {
  const romanNumerals = ["I.", "II.", "III.", "IV.", "V.", "VI.", "VII.", "VIII.", "IX.", "X."];

  return (
    <section className="w-full py-12 md:py-16 bg-[#F7F3EC] border-b border-[#DDD5C5]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 flex flex-col items-center">
        
        {/* Editorial Heading */}
        <div className="flex flex-col items-center text-center mb-12 md:mb-16">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold mb-2">
            Archival Index · Departments
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#16130F] font-normal tracking-tight">
            {title}
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#4F4A42] font-light max-w-[44ch] mt-2">
            Master curations indexed by provenance, artisanal guild, and textile grade.
          </p>
        </div>
        
        {/* Collections Grid: Strict 3:4 Aspect Ratio */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {categories.map((cat, idx) => {
            const rawImg = cat.imageUrl;
            const imgSrc = rawImg && !rawImg.includes("picsum.photos") ? rawImg : "/logo.png";
            const roman = romanNumerals[idx % romanNumerals.length];

            return (
              <Link 
                href={`/collections/${cat.slug}`} 
                key={cat.id || cat.slug} 
                className="group relative aspect-[3/4] bg-[#EFE9DE] border border-[#DDD5C5] overflow-hidden flex flex-col justify-end p-6 select-none transition-all duration-300 hover:border-[#16130F]"
              >
                {/* Dynamic Image with Safe Fallback */}
                <Image 
                  src={imgSrc} 
                  alt={cat.name} 
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-contain p-8 transition-transform duration-700 ease-out group-hover:scale-105" 
                />
                
                {/* Scrim Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#16130F]/90 via-[#16130F]/35 to-transparent pointer-events-none transition-opacity duration-300 group-hover:from-[#16130F]/95" />
                
                {/* Text Layer */}
                <div className="relative z-10 flex flex-col text-white">
                  <span className="font-serif italic text-lg text-[#B08D4F] mb-0.5">
                    {roman}
                  </span>
                  <h3 className="font-serif text-2xl text-white font-normal tracking-tight mb-1.5">
                    {cat.name}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-sans uppercase tracking-[0.16em] text-[#B08D4F] font-semibold group-hover:translate-x-1 transition-transform">
                    <span>Examine Department</span>
                    <span>→</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* View More Button Centered Underneath */}
        {!hideViewAll && (
          <div className="mt-12 md:mt-16">
            <Link 
              href="/collections" 
              className="inline-flex items-center justify-center bg-transparent text-[#16130F] border border-[#16130F] h-[52px] px-10 uppercase font-sans text-xs tracking-[0.16em] font-semibold hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors"
            >
              All Curated Collections →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
