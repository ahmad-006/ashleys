import Link from 'next/link';
import { Playfair_Display } from 'next/font/google';

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export const metadata = {
  title: "Page Not Found | Ashley's",
  description: "The page you are looking for could not be found.",
};

export default function NotFound() {
  return (
    <main className="min-h-[85vh] w-full bg-[#FDFBF7] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Abstract Background Accents */}
      <div className="absolute top-1/4 left-10 md:left-20 w-[30vw] h-[30vw] rounded-full bg-[#F4F0E8] blur-3xl opacity-50 -z-10 pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-10 md:right-20 w-[20vw] h-[20vw] rounded-full bg-[#F4F0E8] blur-3xl opacity-50 -z-10 pointer-events-none"></div>

      <div className="max-w-2xl w-full text-center flex flex-col items-center">
        {/* Subtle Decorative Line */}
        <div className="w-px h-16 md:h-24 bg-[#EAE5DF] mb-8"></div>
        
        <span className="font-sans text-[10px] md:text-xs uppercase tracking-[0.3em] text-[#8A8784] mb-4">Error 404</span>
        
        <h1 className={`font-serif text-5xl md:text-7xl lg:text-8xl text-[#1A1A1A] mb-6 leading-tight ${playfair.className}`}>
          Lost in <br className="hidden md:block" /><span className="italic">Translation</span>
        </h1>
        
        <p className="font-sans text-sm md:text-base text-[#666666] leading-relaxed max-w-md mx-auto mb-10">
          The curation you are looking for has either been moved to our archives or does not exist. Let us guide you back to our latest collections.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link 
            href="/"
            className="w-full sm:w-auto px-10 py-4 bg-[#1A1A1A] text-white font-sans text-[10px] md:text-xs uppercase tracking-widest hover:bg-[#3A3532] transition-colors text-center"
          >
            Return to Homepage
          </Link>
          <Link 
            href="/all-products"
            className="w-full sm:w-auto px-10 py-4 bg-transparent border border-[#1A1A1A] text-[#1A1A1A] font-sans text-[10px] md:text-xs uppercase tracking-widest hover:bg-[#F4F0E8] transition-colors text-center"
          >
            Explore Catalog
          </Link>
        </div>

        {/* Bottom Decorative Line */}
        <div className="w-px h-16 md:h-24 bg-[#EAE5DF] mt-16 md:mt-20"></div>
      </div>
    </main>
  );
}
