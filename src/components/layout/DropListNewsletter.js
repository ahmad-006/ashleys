"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

/**
 * DropListNewsletter ("The Drop List")
 * Spec §5.13:
 * - Background: --forest (#1D2A24).
 * - Centered max-width 640px.
 * - Double-rule brass frame around the newsletter form.
 * - 52px input (paper bg, 0 radius) + brass button ("Join").
 * - Inline accessible status messages.
 */
export default function DropListNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setStatus("error");
      setErrorMessage("Please enter a valid collector email address.");
      return;
    }

    setStatus("loading");
    // Simulate subscription API
    setTimeout(() => {
      setStatus("success");
      setEmail("");
    }, 800);
  };

  return (
    <section className="w-full bg-[#1D2A24] text-[#F7F3EC] py-20 sm:py-24 lg:py-28 border-b border-[#26362E] relative overflow-hidden">
      <div className="max-w-[760px] mx-auto px-4 sm:px-8 text-center relative z-10">
        
        {/* Eyebrow */}
        <span className="text-xs font-mono uppercase tracking-[0.24em] text-[#B08D4F] font-semibold block mb-3">
          Archival Notifications
        </span>

        {/* Heading */}
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#F7F3EC] mb-4">
          Be First to the Next Drop
        </h2>

        {/* Subcopy */}
        <p className="font-sans text-sm sm:text-base text-stone-300 font-light leading-relaxed max-w-lg mx-auto mb-10">
          Archival patrons receive private notification 2 hours before numbered drops go live to the general public.
        </p>

        {/* Double-Rule Framed Form Box */}
        <div className="relative p-2 sm:p-3 border border-[#B08D4F]/40 bg-[#26362E]/70 max-w-xl mx-auto shadow-2xl">
          <div className="border border-[#16130F] p-4 sm:p-6 bg-[#1D2A24]">
            
            {status === "success" ? (
              <div
                role="status"
                className="py-6 px-4 flex flex-col items-center text-center animate-in fade-in"
              >
                <div className="w-10 h-10 rounded-full border border-[#B08D4F] flex items-center justify-center text-[#B08D4F] mb-3">
                  ✓
                </div>
                <h4 className="font-serif text-xl text-[#F7F3EC] mb-1">
                  You are on the Archival List
                </h4>
                <p className="text-xs text-stone-300 font-light max-w-sm">
                  We have catalogued your invitation. You will receive private early access for Drop No. 08.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="Enter your email for private early access..."
                  aria-label="Email address for drop list"
                  required
                  className="flex-1 h-[52px] px-4 bg-[#F7F3EC] text-[#16130F] placeholder-[#675F54] text-sm font-sans rounded-none border border-transparent focus:outline-hidden focus:ring-2 focus:ring-[#B08D4F]"
                />
                <Button
                  type="submit"
                  variant="brass"
                  size="lg"
                  loading={status === "loading"}
                  className="sm:w-auto shrink-0 font-semibold"
                >
                  Join Drop List
                </Button>
              </form>
            )}

            {status === "error" && (
              <p role="alert" className="text-xs text-[#F9E6E3] font-sans mt-3 text-left">
                {errorMessage}
              </p>
            )}

            <p className="text-[11px] font-sans text-stone-400 font-light mt-4 leading-normal">
              Zero spam. We dispatch exclusively when an authentic numbered drop is announced.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
