"use client";
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function HeroSlider({ banners = [], config = {} }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Default autoplay to 3 seconds if not set
  const autoplayInterval = config?.autoplayInterval || 3000;
  const isMultiple = banners.length > 1;

  useEffect(() => {
    if (!isMultiple) return; // Don't auto-rotate if there's only 1 banner

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, autoplayInterval);
    return () => clearInterval(timer);
  }, [currentIndex, isMultiple, autoplayInterval, banners.length]);

  if (banners.length === 0) {
    return null;
  }

  const goToNext = () => setCurrentIndex((prev) => (prev + 1) % banners.length);
  const goToPrev = () => setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));

  return (
    <div className="relative w-full h-[60vh] md:h-[70vh] lg:h-[85vh] overflow-hidden bg-[#F4F0E8]">
      {/* Slides */}
      {banners.map((banner, index) => {
        const isCurrent = index === currentIndex;
        
        const SlideContent = (
          <div 
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            {/* Desktop Image (Hidden on Mobile if mobileImageUrl exists) */}
            <Image
              src={banner.imageUrl}
              alt={banner.altText || "Ashley's Banner"}
              fill
              className={`object-cover object-center ${banner.mobileImageUrl ? 'hidden md:block' : ''}`}
              priority={index === 0}
            />

            {/* Mobile Image (Hidden on Desktop) */}
            {banner.mobileImageUrl && (
              <Image
                src={banner.mobileImageUrl}
                alt={banner.altText || "Ashley's Banner (Mobile)"}
                fill
                className="object-cover object-center md:hidden"
                priority={index === 0}
              />
            )}
          </div>
        );

        if (banner.linkUrl) {
          return (
            <Link href={banner.linkUrl} key={banner.id}>
              {SlideContent}
            </Link>
          );
        }

        return <div key={banner.id}>{SlideContent}</div>;
      })}

      {/* Navigation Arrows (Only show if multiple banners) */}
      {isMultiple && (
        <>
          <button 
            onClick={goToPrev}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/10 backdrop-blur-md text-white hover:bg-black/30 transition-colors shadow-sm"
            aria-label="Previous Slide"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 19l-7-7 7-7"></path></svg>
          </button>

          <button 
            onClick={goToNext}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-black/10 backdrop-blur-md text-white hover:bg-black/30 transition-colors shadow-sm"
            aria-label="Next Slide"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7"></path></svg>
          </button>

          {/* Slide Indicators (Dots) */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full transition-all duration-300 ${
                  index === currentIndex ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
