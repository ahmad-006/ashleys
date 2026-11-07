import SectionHeader from "@/components/ui/SectionHeader";

/**
 * VoicesReviews ("VIII. Voices")
 * Spec §5.11:
 * - Aggregate rating score + rating distribution bars on left.
 * - 3 verified patron review cards on right.
 */
export default function VoicesReviews() {
  const reviews = [
    {
      id: 1,
      quote:
        "The Royal Latha has an undeniable drape that stands apart from standard commercial retail cottons. The weave is dense yet breathes effortlessly in the Lahore summer heat.",
      author: "Barrister Usman K.",
      city: "Lahore",
      verified: true,
      product: "Giza 87 Royal Latha Suite",
    },
    {
      id: 2,
      quote:
        "The Taif Rose flacon is sublime. It opens with sheer botanical clarity and settles into aged Cambodian oudh without ever turning cloying or synthetic. A true masterpiece.",
      author: "Dr. Ayesha Tariq",
      city: "Karachi",
      verified: true,
      product: "Taif Rose & Ambergris Attar",
    },
    {
      id: 3,
      quote:
        "Purchased the Kaptaan double-sole chappal for Eid. The buffalo calfskin is supple straight out of the box with zero blistering. The packaging alone feels like a collector’s lot.",
      author: "Hamza Malik",
      city: "Islamabad",
      verified: true,
      product: "Peshawari Norzi Double Sole",
    },
  ];

  return (
    <section className="w-full bg-[#EFE9DE] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        
        {/* Section Header */}
        <SectionHeader
          numeral="VIII."
          title="Voices & Provenance"
          subcopy="Unvarnished testaments from collectors, patrons, and sartorial connoisseurs."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column (4 Cols): Aggregate Rating & Distribution */}
          <div className="lg:col-span-4 bg-[#F7F3EC] border border-[#DDD5C5] p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#7F5F33] font-semibold block mb-4">
                Patron Consensus
              </span>
              <div className="flex items-baseline gap-4 mb-2">
                <span className="font-serif text-6xl sm:text-7xl text-[#16130F] font-normal leading-none tabular-nums">
                  4.8
                </span>
                <div className="flex flex-col">
                  <span className="text-yellow-700 tracking-widest text-base">★★★★★</span>
                  <span className="text-xs text-[#675F54] font-light mt-1">
                    Based on 148 verified patrons
                  </span>
                </div>
              </div>
            </div>

            {/* Distribution Bars */}
            <div className="mt-8 pt-6 border-t border-[#DDD5C5] space-y-2 text-xs font-sans">
              <div className="flex items-center gap-3">
                <span className="w-8 text-[#675F54]">5 ★</span>
                <div className="flex-1 h-1.5 bg-[#DDD5C5] overflow-hidden">
                  <div className="h-full bg-[#16130F] w-[88%]" />
                </div>
                <span className="w-8 text-right font-mono text-[11px] text-[#675F54]">88%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-8 text-[#675F54]">4 ★</span>
                <div className="flex-1 h-1.5 bg-[#DDD5C5] overflow-hidden">
                  <div className="h-full bg-[#16130F] w-[10%]" />
                </div>
                <span className="w-8 text-right font-mono text-[11px] text-[#675F54]">10%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-8 text-[#675F54]">3 ★</span>
                <div className="flex-1 h-1.5 bg-[#DDD5C5] overflow-hidden">
                  <div className="h-full bg-[#16130F] w-[2%]" />
                </div>
                <span className="w-8 text-right font-mono text-[11px] text-[#675F54]">2%</span>
              </div>
            </div>
          </div>

          {/* Right Column (8 Cols): 3 Review Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#DDD5C5] p-6 sm:p-7 flex flex-col justify-between shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-yellow-700 text-xs tracking-wider">★★★★★</span>
                    <span className="text-[10px] font-mono uppercase bg-[#E1F0E7] text-[#1F6B4A] px-2 py-0.5 font-semibold">
                      Verified
                    </span>
                  </div>

                  <p className="font-sans text-xs sm:text-[13px] text-[#4F4A42] font-light leading-relaxed mb-6 italic">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#DDD5C5]/60">
                  <p className="font-serif text-base text-[#16130F] font-semibold leading-tight">
                    {rev.author}
                  </p>
                  <p className="text-[11px] font-sans text-[#675F54] font-normal mt-0.5">
                    {rev.city} · {rev.product}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
