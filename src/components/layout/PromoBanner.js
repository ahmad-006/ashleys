import Link from 'next/link';

export default function PromoBanner() {
  return (
    // mt-3 provides the exact ~12px gap the user requested below the navbar
    <div className="w-full px-4 md:px-8 mt-3 mb-6">
      <Link href="/collections" className="group block w-full h-[40vh] md:h-[60vh] bg-[#1A1A1A] relative overflow-hidden flex items-center justify-center rounded-sm">
         {/* Dynamic placeholder image for the banner */}
         <img 
            src="https://picsum.photos/seed/ashleys-promo-banner/1600/500" 
            alt="Mid-Season Promotion" 
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000" 
         />
         
         <div className="absolute inset-0 bg-black/30"></div>
         
         <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 w-full h-full">
            <h2 className="font-serif text-4xl md:text-7xl lg:text-[8rem] text-white leading-none tracking-tight mb-4">
              ESSENTIALS.
            </h2>
            <div className="w-[1px] h-12 bg-white/50 mb-4 hidden md:block"></div>
            <span className="text-white text-[10px] md:text-xs uppercase tracking-[0.4em] font-sans font-light">
              The Mid-Season Collection
            </span>
         </div>
      </Link>
    </div>
  );
}
