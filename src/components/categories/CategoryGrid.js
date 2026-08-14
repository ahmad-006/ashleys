import Link from 'next/link';

export default function CategoryGrid({ title, categories, hideViewAll = false }) {
  return (
    <section className="w-full py-8 md:py-10 bg-transparent border-b border-[#EAE5DF]/50 last:border-0">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col items-center text-center">
        
        <div className="flex flex-col items-center mb-12 md:mb-16">
          <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-4">Curated Selections</span>
          <h2 className="font-serif text-4xl md:text-6xl text-[#1A1A1A] italic">{title}</h2>
        </div>
        
        {/* 2x4 Grid on Desktop, 4x2 on Mobile */}
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
          {categories.map((cat) => (
            <Link href={`/all-products?category=${cat.slug}`} key={cat.id} className="w-full aspect-[3/4] bg-[#F4F0E8] relative overflow-hidden flex flex-col group select-none rounded-none">
              {/* Dynamic Image for Category */}
              <img src={cat.imageUrl || `https://picsum.photos/seed/${cat.slug}/600/800`} alt={cat.name} className="absolute inset-0 w-full h-full object-cover grayscale opacity-90 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000" />
              
              {/* Dark Gradient for Text Legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500"></div>
              
              {/* Text Layer - Bottom Left Aligned */}
              <div className="absolute inset-0 flex flex-col items-start justify-end p-6 md:p-8">
                 <h3 className="font-serif text-2xl md:text-3xl text-white mb-2">{cat.name}</h3>
                 <span className="font-sans text-[10px] text-white/70 uppercase tracking-[0.2em] group-hover:text-white transition-colors">Explore Collection &rarr;</span>
              </div>
            </Link>
          ))}
        </div>

        {/* View More Button Centered Underneath */}
        {!hideViewAll && (
          <div className="mt-12 md:mt-16">
            <Link href="/collections" className="inline-block bg-transparent text-[#1A1A1A] border border-[#1A1A1A] px-10 py-4 uppercase font-sans text-[11px] tracking-[0.25em] hover:bg-[#1A1A1A] hover:text-white transition-all duration-300">
              View All Collections
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
