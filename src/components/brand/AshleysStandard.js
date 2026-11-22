import SectionHeader from "@/components/ui/SectionHeader";
import Container from "@/components/ui/Container";

/**
 * AshleysStandard ("VII. The Ashley's Standard")
 * Spec §5.10:
 * - 3 numbered pillars (01, 02, 03) in brass display numerals.
 * - Proof counters row with verified verifiable metrics.
 */
export default function AshleysStandard() {
  const pillars = [
    {
      number: "01",
      title: "Chosen, Not Stocked",
      desc: "We operate on strict curation rather than mass inventory. Every four-meter bolt of Giza cotton, flacon of distilled oudh, and hand-cut leather sole is inspected individually for master provenance.",
    },
    {
      number: "02",
      title: "Fairly Priced",
      desc: "Pure luxury without the artificial high-street markup. Our pricing is tethered transparently to raw yarn grade, density, and senior artisan hours—ensuring heirloom quality remains attainable.",
    },
    {
      number: "03",
      title: "Limited by Design",
      desc: "We commission only what can be crafted with uncompromising precision. Once an archival drop of numbered lots is exhausted, it is closed permanently to preserve authentic scarcity.",
    },
  ];

  const proofCounters = [
    { value: "Limited", label: "Numbered Batch Releases" },
    { value: "100%", label: "Natural Fibre Standard" },
    { value: "4", label: "Artisanal Partner Guilds" },
    { value: "4.8 ★", label: "Patron Satisfaction Score" },
  ];

  return (
    <section className="w-full bg-[#F7F3EC] py-16 sm:py-20 lg:py-28 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header */}
        <SectionHeader
          numeral="VII."
          title="The Ashley's Standard"
          subcopy="Our unyielding commitments to material provenance, transparent pricing, and strict rarity."
        />

        {/* 3 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 mb-16 sm:mb-20">
          {pillars.map((pillar) => (
            <div
              key={pillar.number}
              className="border-t border-[#B08D4F] pt-8 flex flex-col justify-start"
            >
              {/* Brass Display Numeral */}
              <span className="font-serif italic text-4xl sm:text-5xl text-[#7F5F33] mb-4">
                {pillar.number}
              </span>

              {/* Pillar Title */}
              <h3 className="font-serif text-2xl sm:text-3xl text-[#16130F] font-normal tracking-tight mb-3">
                {pillar.title}
              </h3>

              {/* Description */}
              <p className="font-sans text-sm sm:text-base text-[#4F4A42] font-light leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Proof Counters Row */}
        <div className="bg-[#EFE9DE] border border-[#DDD5C5] p-8 sm:p-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-[#DDD5C5]">
            {proofCounters.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center text-center ${
                  idx > 0 ? "pt-6 lg:pt-0" : ""
                }`}
              >
                <span className="font-serif text-4xl sm:text-5xl text-[#16130F] tabular-nums font-normal mb-2">
                  {stat.value}
                </span>
                <span className="text-xs font-sans uppercase tracking-[0.14em] text-[#675F54] font-medium">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

      </Container>
    </section>
  );
}
