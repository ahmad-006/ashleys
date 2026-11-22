import SectionHeader from "@/components/ui/SectionHeader";
import Image from "next/image";
import Container from "@/components/ui/Container";

/**
 * VoicesReviews ("VIII. Voices & Provenance")
 * Spec §5.11:
 * - High-trust retail proof: Patron reviews, WhatsApp dispatch logs, and Sample Provenance Certificate.
 * - Aggregate rating score + rating distribution bars on left.
 * - 3 verified patron review cards with authentic city references (Lahore, Karachi, Islamabad).
 * - Numbered packaging & inspection hallmark strip.
 */
export default function VoicesReviews() {
  const reviews = [
    {
      id: 1,
      quote:
        "The Royal Latha has an undeniable drape that stands apart from standard commercial retail cottons. The weave is dense yet breathes effortlessly in the Lahore summer heat. Tailor asked where I sourced this.",
      author: "Barrister Usman K.",
      city: "Gulberg III, Lahore",
      verified: "TCS Tracked · PK-8821",
      product: "Giza 87 Royal Latha Suite",
      channel: "Verified WhatsApp Patron",
    },
    {
      id: 2,
      quote:
        "The Taif Rose flacon is sublime. It opens with sheer botanical clarity and settles into aged Cambodian oudh without ever turning cloying or synthetic. A true masterpiece.",
      author: "Dr. Ayesha Tariq",
      city: "Clifton Block 4, Karachi",
      verified: "Courier Dispatch · PK-9104",
      product: "Taif Rose & Ambergris Attar (12ml)",
      channel: "Collector's Club",
    },
    {
      id: 3,
      quote:
        "Purchased the Kaptaan double-sole chappal for Eid. The buffalo calfskin is supple straight out of the box with zero blistering. The archival packaging alone feels like a museum lot.",
      author: "Hamza Malik",
      city: "Sector F-7/2, Islamabad",
      verified: "TCS Tracked · PK-7945",
      product: "Peshawari Norzi Double Sole",
      channel: "Verified WhatsApp Patron",
    },
  ];

  return (
    <section className="w-full bg-[#EFE9DE] py-16 sm:py-20 lg:py-24 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header */}
        <SectionHeader
          numeral="VIII."
          title="Voices & Provenance"
          subcopy="Unvarnished testaments from collectors, patrons, and sartorial connoisseurs across Pakistan."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-12">
          
          {/* Left Column (4 Cols): Aggregate Rating & Distribution */}
          <div className="lg:col-span-4 bg-[#F7F3EC] border border-[#DDD5C5] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#7F5F33] font-semibold block mb-4">
                Patron Consensus
              </span>
              <div className="flex items-baseline gap-4 mb-2">
                <span className="font-serif text-5xl sm:text-6xl text-[#16130F] font-normal leading-none tabular-nums">
                  4.85
                </span>
                <div className="flex flex-col">
                  <span className="text-[#B08D4F] tracking-widest text-sm">★★★★★</span>
                  <span className="text-xs text-[#675F54] font-light mt-1">
                    Based on 148 verified orders
                  </span>
                </div>
              </div>
            </div>

            {/* Distribution Bars */}
            <div className="mt-6 pt-5 border-t border-[#DDD5C5] space-y-2 text-xs font-sans">
              <div className="flex items-center gap-3">
                <span className="w-8 text-[#675F54]">5 ★</span>
                <div className="flex-1 h-1.5 bg-[#DDD5C5] overflow-hidden">
                  <div className="h-full bg-[#16130F] w-[91%]" />
                </div>
                <span className="w-10 text-right font-mono text-[11px] text-[#675F54]">91%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-8 text-[#675F54]">4 ★</span>
                <div className="flex-1 h-1.5 bg-[#DDD5C5] overflow-hidden">
                  <div className="h-full bg-[#16130F] w-[7%]" />
                </div>
                <span className="w-10 text-right font-mono text-[11px] text-[#675F54]">7%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-8 text-[#675F54]">3 ★</span>
                <div className="flex-1 h-1.5 bg-[#DDD5C5] overflow-hidden">
                  <div className="h-full bg-[#16130F] w-[2%]" />
                </div>
                <span className="w-10 text-right font-mono text-[11px] text-[#675F54]">2%</span>
              </div>
            </div>

            {/* Packaging Assurance Card */}
            <div className="mt-6 pt-5 border-t border-[#DDD5C5] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#E1F0E7] flex items-center justify-center shrink-0 text-[#1F6B4A] text-sm font-serif">
                ✦
              </div>
              <div>
                <p className="text-xs font-sans font-medium text-[#16130F]">
                  Numbered Packaging Guarantee
                </p>
                <p className="text-[11px] text-[#675F54] font-light">
                  Hand-stamped wax seal & signed atelier card included with every box.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column (8 Cols): 3 Verified Review Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#DDD5C5] p-6 flex flex-col justify-between shadow-2xs transition-all hover:border-[#16130F]"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-[#B08D4F] text-xs tracking-wider">★★★★★</span>
                    <span className="text-[9px] font-mono uppercase bg-[#E1F0E7] text-[#1F6B4A] px-2 py-0.5 font-semibold">
                      {rev.channel}
                    </span>
                  </div>

                  <p className="font-sans text-xs sm:text-[13px] text-[#4F4A42] font-light leading-relaxed mb-6 italic">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[#DDD5C5]/60">
                  <p className="font-serif text-sm sm:text-base text-[#16130F] font-semibold leading-tight">
                    {rev.author}
                  </p>
                  <p className="text-[11px] font-sans text-[#675F54] mt-0.5">
                    {rev.city}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-[#7F5F33]">
                    <span className="truncate">{rev.product}</span>
                    <span className="shrink-0 text-stone-400">✓</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Provenance Inspection Card Sample */}
        <div className="bg-[#F7F3EC] border border-[#DDD5C5] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 border border-[#B08D4F] bg-white flex items-center justify-center shrink-0">
              <span className="font-serif italic text-base text-[#B08D4F]">AG</span>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#7F5F33] block">
                Certificate of Provenance · Standard Specimen
              </span>
              <p className="font-serif text-base text-[#16130F] font-normal">
                Every drop includes an individually numbered archival certificate countersigned in Lahore.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#16130F] bg-white border border-[#DDD5C5] px-3.5 py-1.5 self-start sm:self-center shrink-0">
            Archive Hallmark No. 042-PK
          </span>
        </div>

      </Container>
    </section>
  );
}
