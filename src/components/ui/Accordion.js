"use client";

import { useState, useId } from "react";

/**
 * Accordion Primitive (Spec G-3, PL-4, PD-15)
 * WAI-ARIA APG compliant accordion for filters, product specifications, and FAQs:
 * - Keyboard accessible (Space/Enter toggle).
 * - Full ARIA attributes (aria-expanded, aria-controls, role="region").
 * - Luxury editorial styling with fine hairlines and rotating arrow.
 */
export default function Accordion({
  title,
  subtitle,
  badge,
  children,
  defaultOpen = false,
  isDark = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const id = useId();
  const buttonId = `accordion-btn-${id}`;
  const contentId = `accordion-panel-${id}`;

  return (
    <div
      className={`border-b ${
        isDark ? "border-[#DDD5C5]/20 text-[#F7F3EC]" : "border-[#DDD5C5] text-[#16130F]"
      } ${className}`}
    >
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full py-4 flex items-center justify-between text-left transition-colors focus-visible:outline-2 focus-visible:outline-current ${
            isDark
              ? "hover:text-[#B08D4F]"
              : "hover:text-[#7F5F33]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="font-sans text-[13px] sm:text-[14px] uppercase tracking-[0.14em] font-medium">
              {title}
            </span>
            {badge && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 border ${
                  isDark
                    ? "border-[#B08D4F]/40 text-[#B08D4F]"
                    : "border-[#DDD5C5] text-[#675F54]"
                }`}
              >
                {badge}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {subtitle && (
              <span
                className={`text-xs font-sans font-light hidden sm:inline-block ${
                  isDark ? "text-stone-400" : "text-[#675F54]"
                }`}
              >
                {subtitle}
              </span>
            )}
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-[#B08D4F]" : "text-[#675F54]"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </button>
      </h3>

      <div
        id={contentId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!isOpen}
        className={`pb-5 pt-1 text-xs sm:text-[13px] font-sans leading-relaxed animate-in fade-in duration-200 ${
          isDark ? "text-stone-300" : "text-[#4F4A42]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
