"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import PlateCaption from "@/components/ui/PlateCaption";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import Container from "@/components/ui/Container";

/**
 * CatalogueHero ("The Current Drop")
 * Spec §5.2:
 * - Collector's auction-house editorial collage.
 * - Left 5 cols: Eyebrow, H1 76px ("Quality worth *finding.*"), Subcopy, Dual CTAs, Live drop countdown & stock meter.
 * - Right 7 cols: Main plate 4:5 in DoubleRuleFrame + interactive overlapping 3:4 detail plate + museum plate caption.
 * - Subtle movement: pulsing availability beacon, live countdown, hover detail reveal, smooth stock bar.
 */
export default function CatalogueHero({
  eyebrow = "The Autumn Drop · Drop No. 07",
  headline = "Quality worth",
  italicWord = "finding.",
  subcopy = "A curated editorial selection of limited Egyptian cottons, pure cashmere pashminas, and aged Taif attars. Strictly first come, first served.",
  mainImageUrl = "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
  detailImageUrl = "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?w=800&q=80",
  plateCaption = "Pure Giza 87 Egyptian Cotton & Taif Rose Flacon",
  dropEndsAt = "2026-11-20T23:59:59Z",
  totalPieces = 120,
  remainingPieces = 38,
}) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: "02",
    hours: "14",
    minutes: "09",
    seconds: "42",
  });

  // Client-side drop countdown with seconds ticking
  useEffect(() => {
    setMounted(true);
    const calculateTime = () => {
      const difference = +new Date(dropEndsAt) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: String(Math.floor(difference / (1000 * 60 * 60 * 24))).padStart(2, "0"),
          hours: String(Math.floor((difference / (1000 * 60 * 60)) % 24)).padStart(2, "0"),
          minutes: String(Math.floor((difference / 1000 / 60) % 60)).padStart(2, "0"),
          seconds: String(Math.floor((difference / 1000) % 60)).padStart(2, "0"),
        });
      }
    };
    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [dropEndsAt]);

  const stockPercentage = Math.round((remainingPieces / totalPieces) * 100);

  return (
    <section className="relative w-full bg-[#F7F3EC] border-b border-[#DDD5C5] overflow-x-clip">
      <Container className="py-6 sm:py-8 lg:py-10 xl:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: 5 Cols Text & CTAs centered against hero plate */}
          <div className="lg:col-span-5 flex flex-col justify-center order-2 lg:order-1 z-10">
            {/* Eyebrow with subtle pulsing green live beacon */}
            <div className="flex items-center gap-2.5 mb-3 sm:mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1F6B4A] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1F6B4A]" />
              </span>
              <span className="text-xs sm:text-[13px] font-sans font-semibold uppercase tracking-[0.16em] text-[#16130F]">
                {eyebrow}
              </span>
            </div>

            {/* H1 Display Serif */}
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[66px] font-normal leading-[1.04] tracking-tight text-[#16130F] mb-4">
              {headline} <em className="italic font-normal">{italicWord}</em>
            </h1>

            {/* Subcopy Body L */}
            <p className="font-sans text-base sm:text-[17px] text-[#4F4A42] font-light leading-relaxed max-w-[44ch] mb-6 sm:mb-7">
              {subcopy}
            </p>

            {/* Dual CTAs (52px height) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
              <Button href="/all-products" variant="primary" size="lg">
                Shop The Drop
              </Button>
              <Button href="/#story" variant="tertiary" className="text-xs sm:text-sm self-center sm:self-auto">
                Our Story →
              </Button>
            </div>

            {/* Live Drop Scarcity & Countdown Block */}
            <div className="pt-4 border-t border-[#DDD5C5]">
              <div className="flex flex-wrap items-center justify-between gap-y-2 text-xs font-mono text-[#675F54] tabular-nums mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[#B08D4F]">▸</span>
                  <span>
                    <strong className="text-[#16130F] font-semibold">{remainingPieces}</strong> of {totalPieces} remaining ({stockPercentage}%)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[#B08D4F]">⏳</span>
                  <span>
                    Closes in{" "}
                    <strong
                      className="text-[#16130F] font-semibold font-mono tabular-nums"
                      suppressHydrationWarning
                    >
                      {mounted
                        ? `${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s`
                        : "02d 14h 09m 42s"}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Subtle Linear Stock Meter */}
              <div className="w-full h-1.5 bg-[#DDD5C5]/70 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#B08D4F] to-[#1F6B4A] transition-all duration-700 ease-out"
                  style={{ width: `${stockPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: 7 Cols Image Cluster (capped at ~58vh for fold compliance) */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-end order-1 lg:order-2">
            <div className="relative w-full max-w-[480px] lg:max-w-[500px] max-h-[58vh] group/hero">
              
              {/* Main Plate 4:5 with Flush-Grid Double-Rule Frame */}
              <DoubleRuleFrame offset={0}>
                <div className="relative aspect-[4/5] w-full max-h-[58vh] bg-[#16130F] overflow-hidden">
                  {/* Main Plate Image */}
                  <Image
                    src={mainImageUrl}
                    alt={plateCaption}
                    fill
                    priority
                    sizes="(min-width: 1280px) 580px, 90vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover/hero:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16130F]/60 via-transparent to-transparent pointer-events-none" />

                  {/* Corner Lot Tag */}
                  <div className="absolute top-4 left-4 z-30 bg-[#F7F3EC]/95 backdrop-blur-xs border border-[#DDD5C5] px-3 py-1 shadow-xs">
                    <span className="font-mono text-xs font-semibold text-[#16130F]">No. 708</span>
                  </div>
                </div>
              </DoubleRuleFrame>

              {/* Overlapping 3:4 Detail Shot (Spec HE-1: Constrained within grid, no container overflow) */}
              <div className="hidden sm:block absolute -bottom-6 -right-2 sm:-right-4 lg:-right-3 w-40 sm:w-48 md:w-52 aspect-[3/4] bg-[#EFE9DE] border-4 border-[#F7F3EC] shadow-2xl z-30 overflow-hidden transition-all duration-500 group-hover/hero:translate-x-1 group-hover/hero:-translate-y-1 group-hover/hero:border-[#B08D4F]">
                <Image
                  src={detailImageUrl}
                  alt="Detail close-up"
                  fill
                  sizes="220px"
                  className="object-cover transition-transform duration-700 group-hover/hero:scale-115"
                />
                <div className="absolute bottom-2 inset-x-2 bg-[#16130F]/90 backdrop-blur-xs text-[#F7F3EC] text-[10px] font-mono uppercase tracking-wider py-1 text-center">
                  Macro Weave Detail ↗
                </div>
              </div>

              {/* Plate Caption */}
              <div className="mt-8 sm:mt-12 flex justify-start lg:justify-end">
                <PlateCaption plate="I" title={plateCaption} subline="Autumn Drop Collection" />
              </div>

            </div>
          </div>

        </div>
      </Container>
    </section>
  );
}
