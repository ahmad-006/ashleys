"use client";

import { useState } from "react";

/**
 * MaterialsMarquee (Spec AM-1 & AM-2)
 * Editorial provenance ticker ribbon:
 * - Slow horizontal loop of certified raw materials & origin workshops.
 * - WCAG 2.2.2 compliant pause/play button (AM-1) + pause on hover and focus.
 * - Seamless edge fade mask (AM-2) using CSS linear-gradient mask.
 * - Sits on paper-2 (#EFE9DE) with hairline borders.
 */
export default function MaterialsMarquee() {
  const [isPaused, setIsPaused] = useState(false);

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
      className="group relative w-full bg-[#EFE9DE] border-y border-[#DDD5C5] py-3.5 overflow-hidden select-none flex items-center"
      role="region"
      aria-label="Artisanal Materials Provenance Ticker"
    >
      {/* Edge Fade Mask Container (Spec AM-2) */}
      <div
        className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      >
        <div
          className="animate-marquee flex items-center group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
          style={{ animationPlayState: isPaused ? "paused" : "running" }}
        >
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

      {/* Accessible Pause/Play Button (Spec AM-1: WCAG 2.2.2 Compliant) */}
      <div className="absolute right-4 z-20">
        <button
          type="button"
          onClick={() => setIsPaused(!isPaused)}
          aria-label={isPaused ? "Resume materials ticker" : "Pause materials ticker"}
          className="w-8 h-8 flex items-center justify-center bg-[#F7F3EC]/90 hover:bg-[#F7F3EC] text-[#16130F] border border-[#DDD5C5] shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-[#16130F]"
        >
          {isPaused ? (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
