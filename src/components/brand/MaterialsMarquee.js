"use client";

/**
 * MaterialsMarquee
 * Editorial provenance ticker ribbon.
 * - Slow horizontal loop of certified raw materials & origin workshops.
 * - Pauses on hover; disabled under prefers-reduced-motion.
 * - Sits on paper-2 (#EFE9DE) with hairline borders.
 */
export default function MaterialsMarquee() {
  const materials = [
    { name: "Giza 87 Egyptian Cotton", origin: "Alexandria, Egypt" },
    { name: "Changthangi Cashmere Pashmina", origin: "Swat Valley, PK" },
    { name: "Pure Taif Rose & Ambergris Attar", origin: "Taif, Hejaz" },
    { name: "Full-Grain Buff Calfskin Leather", origin: "Peshawar Atelier" },
    { name: "Sand-Cast Solid Brass Hardware", origin: "Gujranwala, PK" },
    { name: "1998 Vintage Cambodian Dehn Al Oudh", origin: "Kampong Speu" },
    { name: "Chinese Mulberry 10-Pound Boski Silk", origin: "Raw Mulberry Archive" },
  ];

  return (
    <div
      className="w-full bg-[#EFE9DE] border-y border-[#DDD5C5] py-3.5 overflow-hidden select-none"
      role="region"
      aria-label="Artisanal Materials Provenance Ticker"
    >
      <div className="animate-marquee flex items-center">
        {/* Render 2 identical sets for seamless continuous loop */}
        {[...materials, ...materials].map((item, idx) => (
          <div key={idx} className="flex items-center gap-6 sm:gap-8 px-4 sm:px-6 shrink-0">
            <span className="text-[11px] sm:text-xs font-sans uppercase font-medium tracking-[0.2em] text-[#16130F]">
              {item.name}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#7F5F33] bg-[#F7F3EC] px-2 py-0.5 border border-[#DDD5C5]/80">
              {item.origin}
            </span>
            <span className="text-[#B08D4F] text-xs font-serif select-none">
              ✦
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
