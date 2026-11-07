"use client";

import { useEffect, useState } from "react";

/**
 * ChapterRail
 * Thin desktop-only left index (I, II, III... IX) that highlights as you scroll,
 * making the page feel like an archival collector's book.
 */
export default function ChapterRail() {
  const [activeChapter, setActiveChapter] = useState("I");
  const [visible, setVisible] = useState(false);

  const chapters = [
    { numeral: "I", label: "The Index", id: "chapter-i" },
    { numeral: "II", label: "Now Showing", id: "chapter-ii" },
    { numeral: "III", label: "Find of the Week", id: "chapter-iii" },
    { numeral: "IV", label: "The Vault", id: "chapter-iv" },
    { numeral: "V", label: "Shop by Budget", id: "chapter-v" },
    { numeral: "VI", label: "Fresh Inventory", id: "chapter-vi" },
    { numeral: "VII", label: "The Standard", id: "chapter-vii" },
    { numeral: "VIII", label: "Voices & Provenance", id: "chapter-viii" },
    { numeral: "IX", label: "Our Story", id: "chapter-ix" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      // Only show after scrolling past the hero
      if (window.scrollY > 450) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // IntersectionObserver to observe chapters
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const found = chapters.find((c) => c.id === entry.target.id);
            if (found) {
              setActiveChapter(found.numeral);
            }
          }
        });
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: 0,
      }
    );

    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const scrollToChapter = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <aside
      aria-label="Catalogue Chapter Index"
      className={`hidden 2xl:flex flex-col items-center fixed left-6 top-1/2 -translate-y-1/2 z-40 transition-all duration-500 pointer-events-auto select-none ${
        visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none"
      }`}
    >
      <div className="bg-[#F7F3EC]/90 backdrop-blur-md border border-[#DDD5C5] px-2 py-4 shadow-sm flex flex-col items-center gap-3">
        <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#7F5F33] writing-mode-vertical rotate-180 mb-1 opacity-70">
          Book
        </span>

        <div className="w-4 h-[1px] bg-[#DDD5C5]" />

        {chapters.map((c) => {
          const isActive = activeChapter === c.numeral;
          return (
            <button
              key={c.numeral}
              type="button"
              onClick={() => scrollToChapter(c.id)}
              className="group relative flex items-center justify-center w-7 h-7 transition-colors focus:outline-hidden"
              aria-label={`Scroll to Chapter ${c.numeral}: ${c.label}`}
            >
              {/* Roman Numeral */}
              <span
                className={`font-serif italic text-xs transition-all duration-300 ${
                  isActive
                    ? "text-[#B08D4F] font-bold scale-125"
                    : "text-[#675F54] hover:text-[#16130F] font-normal"
                }`}
              >
                {c.numeral}
              </span>

              {/* Active Indicator Dot */}
              {isActive && (
                <span className="absolute -left-1 w-1 h-1 rounded-full bg-[#B08D4F]" />
              )}

              {/* Tooltip on Hover */}
              <span className="pointer-events-none absolute left-full ml-3 px-2 py-1 bg-[#16130F] text-[#F7F3EC] text-[10px] font-mono tracking-wider uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md z-50">
                Ch. {c.numeral} · {c.label}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
