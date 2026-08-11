"use client";
import { useRef, useState } from 'react';
import Link from 'next/link';

export default function ProductCarousel({ title, products, viewMoreLink, theme = 'light' }) {
  const sliderRef = useRef(null);
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const themes = {
    light: {
      bg: "bg-transparent",
      text: "text-[#1A1A1A]",
      subText: "text-[#666666]",
      price: "text-[#3A3532]",
      border: "border-[#EAE5DF]/50",
      btnBorder: "border-[#EAE5DF]",
      btnHover: "hover:bg-[#F4F0E8]",
      btnText: "text-[#3A3532]",
      cardBg: "bg-[#F4F0E8]"
    },
    sand: {
      bg: "bg-[#F0EBE1]",
      text: "text-[#1A1A1A]",
      subText: "text-[#5C574F]",
      price: "text-[#1A1A1A]",
      border: "border-[#E3DCD0]",
      btnBorder: "border-[#D6CEC0]",
      btnHover: "hover:bg-[#E3DCD0]",
      btnText: "text-[#1A1A1A]",
      cardBg: "bg-[#E3DCD0]"
    },
    blush: {
      bg: "bg-[#F5EBE6]",
      text: "text-[#2D2420]",
      subText: "text-[#7A6B65]",
      price: "text-[#2D2420]",
      border: "border-[#E8DFD9]",
      btnBorder: "border-[#DBCFC7]",
      btnHover: "hover:bg-[#E8DFD9]",
      btnText: "text-[#2D2420]",
      cardBg: "bg-[#E8DFD9]"
    },
    mist: {
      bg: "bg-[#E8ECEE]",
      text: "text-[#1C262B]",
      subText: "text-[#5B6D75]",
      price: "text-[#1C262B]",
      border: "border-[#D9E0E3]",
      btnBorder: "border-[#C5D0D5]",
      btnHover: "hover:bg-[#D9E0E3]",
      btnText: "text-[#1C262B]",
      cardBg: "bg-[#D9E0E3]"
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
      const cardWidth = sliderRef.current.firstElementChild.offsetWidth + 24; // exact card width + gap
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
    <section className={`w-full py-8 md:py-10 ${t.bg} ${t.border} border-b last:border-0 transition-colors duration-500`}>
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 mb-8 flex justify-between items-end">
        <h2 className={`font-serif text-3xl md:text-5xl ${t.text}`}>{title}</h2>
        {viewMoreLink && (
          <div className="flex items-center gap-6">
            <Link href={viewMoreLink} className={`hidden md:block text-[10px] uppercase tracking-[0.25em] ${t.subText} hover:${t.text} transition-colors pb-1 border-b border-transparent hover:border-current`}>
              View All
            </Link>
            <div className="flex gap-2">
              <button onClick={slideLeft} className={`w-10 h-10 border ${t.btnBorder} flex items-center justify-center rounded-full ${t.btnHover} transition-colors ${t.btnText}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 19.5L8.25 12l7.5-7.5"></path></svg>
              </button>
              <button onClick={slideRight} className={`w-10 h-10 border ${t.btnBorder} flex items-center justify-center rounded-full ${t.btnHover} transition-colors ${t.btnText}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg>
              </button>
            </div>
          </div>
        )}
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
          {products.map((product) => (
            <Link href={`/product/${product.slug}`} key={product.id} className="min-w-[50vw] sm:min-w-[25vw] lg:min-w-[18vw] snap-start flex flex-col group select-none" draggable={false}>
              <div className={`w-full aspect-[3/4] ${t.cardBg} mb-5 relative overflow-hidden pointer-events-none rounded-none`}>
                 {product.imageUrl ? (
                   <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover mix-blend-multiply opacity-90 transition-transform duration-700 group-hover:scale-105" />
                 ) : (
                   <div className="w-full h-full bg-black/0 group-hover:bg-black/5 transition-colors duration-500"></div>
                 )}
              </div>
              <div className="flex flex-col mt-2">
                <h3 className={`font-sans text-[11px] md:text-xs uppercase tracking-widest ${t.text} group-hover:opacity-50 transition-opacity mb-1`}>{product.name}</h3>
                <p className={`font-serif text-sm md:text-base italic ${t.subText} line-clamp-1 mb-2`}>{product.description}</p>
                <p className={`font-sans text-[13px] ${t.price}`}>{product.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
