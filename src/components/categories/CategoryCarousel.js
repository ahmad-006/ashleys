"use client";
import { useRef, useState } from 'react';
import Link from 'next/link';

export default function CategoryCarousel({ title, categories, theme = 'light' }) {
  const sliderRef = useRef(null);
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const themes = {
    light: {
      bg: "bg-transparent",
      text: "text-[#1A1A1A]",
      border: "border-[#EAE5DF]/50",
      btnBorder: "border-[#EAE5DF]",
      btnHover: "hover:bg-[#F4F0E8]",
      btnText: "text-[#3A3532]",
      cardBg: "bg-[#E6DCCF]",
      cardText: "text-[#3A3532]"
    },
    clay: {
      bg: "bg-[#C48F7B]",
      text: "text-white",
      border: "border-[#B37E6A]/50",
      btnBorder: "border-white/30",
      btnHover: "hover:bg-[#B37E6A]",
      btnText: "text-white",
      cardBg: "bg-[#E6DCCF]",
      cardText: "text-[#3A3532]"
    }
  };

  const t = themes[theme];

  const handleMouseDown = (e) => {
    setIsDown(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDown(false);
  const handleMouseUp = () => setIsDown(false);
  const handleMouseMove = (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    sliderRef.current.scrollLeft = scrollLeft - (x - startX) * 2;
  };

  const slideLeft = () => {
    if (sliderRef.current && sliderRef.current.firstElementChild) {
      const cardWidth = sliderRef.current.firstElementChild.offsetWidth + 24;
      sliderRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    }
  };
  const slideRight = () => {
    if (sliderRef.current && sliderRef.current.firstElementChild) {
      const cardWidth = sliderRef.current.firstElementChild.offsetWidth + 24;
      sliderRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
    }
  };

  return (
    <section className={`w-full py-12 md:py-24 ${t.bg} ${t.border} border-b last:border-0 transition-colors duration-500`}>
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 mb-8 flex justify-between items-end">
        <h2 className={`font-serif text-3xl md:text-5xl ${t.text}`}>{title}</h2>
        <div className="flex gap-2">
          <button onClick={slideLeft} className={`w-10 h-10 border ${t.btnBorder} flex items-center justify-center rounded-full ${t.btnHover} transition-colors ${t.btnText}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 19.5L8.25 12l7.5-7.5"></path></svg>
          </button>
          <button onClick={slideRight} className={`w-10 h-10 border ${t.btnBorder} flex items-center justify-center rounded-full ${t.btnHover} transition-colors ${t.btnText}`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg>
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div 
          ref={sliderRef}
          className="w-full overflow-x-auto scrollbar-hide snap-x snap-mandatory flex gap-6 md:gap-8 pb-8 cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
        >
          {categories.map((cat) => (
            <Link href={`/collections/${cat.slug}`} key={cat.id} className="min-w-[40vw] sm:min-w-[22vw] lg:min-w-[14vw] snap-start flex flex-col group select-none" draggable={false}>
              <div className={`w-full aspect-square ${t.cardBg} mb-4 relative overflow-hidden flex items-center justify-center pointer-events-none rounded-sm`}>
                 <div className="absolute inset-0 bg-[#FDFBF7]/20 group-hover:bg-transparent transition-colors duration-500"></div>
                 <h3 className={`font-serif text-2xl ${t.cardText} text-center px-4 group-hover:scale-105 transition-transform duration-700`}>{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
