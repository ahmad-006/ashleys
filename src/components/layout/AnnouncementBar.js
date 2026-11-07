"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

/**
 * AnnouncementBar
 * Spec §5.0: Height 36px (32px mobile), bg --ink, text --paper 12px/500 uppercase 0.1em.
 * Non-sticky (scrolls away with page). Dismissible with 7-day memory.
 * Rotates 2 messages every 6s, pauses on hover, respects reduced-motion.
 */
export default function AnnouncementBar() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const messages = [
    {
      text: "Complimentary Tracked Delivery Nationwide on Orders Over Rs. 8,000",
      link: "/all-products",
    },
    {
      text: "Cash on Delivery & Direct Bank Transfer Accepted Across Pakistan",
      link: "/all-products",
    },
  ];

  // Check 7-day dismissal in localStorage on mount
  useEffect(() => {
    try {
      const dismissedUntil = localStorage.getItem("ashleys_announcement_dismissed");
      if (dismissedUntil && new Date().getTime() < Number(dismissedUntil)) {
        setIsDismissed(true);
      } else {
        setIsDismissed(false);
      }
    } catch {
      setIsDismissed(false);
    }
  }, []);

  // Rotate messages every 6s unless paused
  useEffect(() => {
    if (isDismissed || isPaused) return;

    // Check prefers-reduced-motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isDismissed, isPaused, messages.length]);

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      // 7 days in milliseconds
      const sevenDays = 7 * 24 * 60 * 60 * 1000;
      localStorage.setItem(
        "ashleys_announcement_dismissed",
        String(new Date().getTime() + sevenDays)
      );
    } catch {
      // Ignore storage errors
    }
  };

  if (isDismissed) return null;

  const activeMsg = messages[currentMessage];

  return (
    <aside
      aria-label="Announcement"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative z-30 w-full h-8 sm:h-9 bg-[#16130F] text-[#F7F3EC] flex items-center justify-between px-4 sm:px-8 border-b border-black/20 select-none overflow-hidden"
    >
      {/* Empty spacer for alignment on left */}
      <div className="w-8 shrink-0 hidden sm:block" />

      {/* Center message */}
      <div className="flex-1 flex items-center justify-center text-center">
        <Link
          href={activeMsg.link}
          className="inline-flex items-center gap-2 text-[11px] sm:text-[12px] font-sans font-medium uppercase tracking-[0.14em] text-[#F7F3EC] hover:text-[#B08D4F] transition-colors truncate max-w-[85vw]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B4A] shrink-0" />
          <span className="truncate">{activeMsg.text}</span>
        </Link>
      </div>

      {/* Dismiss Button (44x44px touch area) */}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss announcement for 7 days"
        className="w-8 h-8 sm:w-9 sm:h-9 -mr-2 sm:mr-0 flex items-center justify-center text-[#F7F3EC]/70 hover:text-[#F7F3EC] transition-colors focus-visible:outline-2 focus-visible:outline-[#B08D4F]"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </aside>
  );
}
