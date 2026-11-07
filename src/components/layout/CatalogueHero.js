"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import PlateCaption from "@/components/ui/PlateCaption";

/**
 * CatalogueHero ("The Current Drop")
 * Spec §5.2:
 * - Collector's auction-house editorial collage.
 * - Left 5 cols: Eyebrow, H1 76px ("Quality worth *finding.*"), Subcopy, Dual CTAs, Live drop countdown.
 * - Right 7 cols: Main plate 4:5 in double-rule frame + overlapping 3:4 detail plate + museum plate caption.
 * - Responsive: Stacks gracefully on tablet and mobile.
 */
export default function CatalogueHero({
  eyebrow = "The Autumn Drop · Drop No. 07",
  headline = "Quality worth",
  italicWord = "finding.",
  subcopy = "A curated collection of bespoke Egyptian cottons, hand-loomed pashminas, and aged attars. Limited to 120 pieces worldwide.",
  mainImageUrl = "/logo.png",
  detailImageUrl = "/logo.png",
  plateCaption = "Pure Giza 87 Egyptian Cotton & Taif Rose Flacon",
  dropEndsAt = "2026-11-20T23:59:59Z",
  totalPieces = 120,
  remainingPieces = 38,
}) {
  const [timeLeft, setTimeLeft] = useState({
    days: "02",
    hours: "14",
    minutes: "09",
  });

  // Client-side drop countdown
  useEffect(() => {
    const calculateTime = () => {
      const difference = +new Date(dropEndsAt) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: String(Math.floor(difference / (1000 * 60 * 60 * 24))).padStart(2, "0"),
          hours: String(Math.floor((difference / (1000 * 60 * 60)) % 24)).padStart(2, "0"),
          minutes: String(Math.floor((difference / 1000 / 60) % 60)).padStart(2, "0"),
        });
      }
    };
    calculateTime();
    const timer = setInterval(calculateTime, 60000);
    return () => clearInterval(timer);
  }, [dropEndsAt]);

  return (
    <section className="relative w-full bg-[#F7F3EC] border-b border-[#DDD5C5] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center min-h-[580px] lg:min-h-[640px]">
          
          {/* Left Column: 5 Cols Text & CTAs */}
          <div className="lg:col-span-5 flex flex-col justify-center order-2 lg:order-1 z-10">
            {/* Eyebrow */}
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B4A]" />
              <span className="text-xs sm:text-[13px] font-sans font-semibold uppercase tracking-[0.16em] text-[#16130F]">
                {eyebrow}
              </span>
            </div>

            {/* H1 Display Serif 76px */}
            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-normal leading-[1.02] tracking-tight text-[#16130F] mb-6">
              {headline} <em className="italic font-normal">{italicWord}</em>
            </h1>

            {/* Subcopy Body L */}
            <p className="font-sans text-base sm:text-lg text-[#4F4A42] font-light leading-relaxed max-w-[44ch] mb-8 sm:mb-10">
              {subcopy}
            </p>

            {/* Dual CTAs (52px height) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
              <Button href="/all-products" variant="primary" size="lg">
                Shop The Drop
              </Button>
              <Button href="/#story" variant="tertiary" className="text-xs sm:text-sm self-center sm:self-auto">
                Our Story →
              </Button>
            </div>

            {/* Live Drop Meta Row */}
            <div className="pt-6 border-t border-[#DDD5C5] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#675F54] tabular-nums">
              <div className="flex items-center gap-2">
                <span className="text-[#B08D4F]">▸</span>
                <span>
                  <strong className="text-[#16130F]">{remainingPieces}</strong> of {totalPieces} remaining
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>·</span>
                <span>
                  Drop ends in <strong className="text-[#16130F]">{timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: 7 Cols Image Cluster */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-end order-1 lg:order-2">
            <div className="relative w-full max-w-[540px] lg:max-w-[580px]">
              
              {/* Main Plate 4:5 with Double-Rule Frame */}
              <div className="relative aspect-[4/5] w-full bg-[#EFE9DE] shadow-sm">
                {/* Double Rule Frame (1px ink + 1px brass offset by 10px) */}
                <div className="absolute inset-0 border border-[#16130F] -m-2 sm:-m-3 pointer-events-none z-20" />
                <div className="absolute inset-0 border border-[#B08D4F] pointer-events-none z-20" />

                {/* Main Plate Image */}
                <Image
                  src={mainImageUrl}
                  alt={plateCaption}
                  fill
                  priority
                  sizes="(min-width: 1280px) 580px, 90vw"
                  className="object-contain p-8 sm:p-12 transition-transform duration-700 ease-out hover:scale-105"
                />

                {/* Corner Lot Tag */}
                <div className="absolute top-4 left-4 z-30 bg-[#F7F3EC]/95 border border-[#DDD5C5] px-2.5 py-1">
                  <span className="font-mono text-xs font-semibold text-[#16130F]">Lot #708</span>
                </div>
              </div>

              {/* Overlapping 3:4 Detail Shot (Desktop/Tablet only) */}
              <div className="hidden sm:block absolute -bottom-8 -right-6 lg:-bottom-10 lg:-right-8 w-44 sm:w-52 md:w-56 aspect-[3/4] bg-[#EFE9DE] border-4 border-[#F7F3EC] shadow-xl z-30 overflow-hidden group">
                <Image
                  src={detailImageUrl}
                  alt="Detail close-up"
                  fill
                  sizes="220px"
                  className="object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-[#16130F]/90 text-[#F7F3EC] text-[10px] font-mono uppercase px-2 py-1 text-center">
                  Macro Weave
                </div>
              </div>

              {/* Plate Caption */}
              <div className="mt-6 sm:mt-12 flex justify-start lg:justify-end">
                <PlateCaption plate="I" title={plateCaption} subline="Autumn Drop Collection" />
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
