import Image from "next/image";
import SectionHeader from "@/components/ui/SectionHeader";
import DoubleRuleFrame from "@/components/ui/DoubleRuleFrame";
import PlateCaption from "@/components/ui/PlateCaption";
import Button from "@/components/ui/Button";
import ProvenanceMap from "@/components/brand/ProvenanceMap";
import Container from "@/components/ui/Container";

/**
 * OurStory ("IX. Our Story")
 * Spec §5.12:
 * - Left 5 cols: Archival atelier photograph in double-rule frame with museum caption.
 * - Right 7 cols: Editorial heritage narrative, brass pull-quote, and founder hallmark.
 * - Artisanal Supply Axis: Interactive Provenance Map SVG (Alexandria → Swat → Gujranwala → Lahore).
 */
export default function OurStory() {
  return (
    <section id="story" className="w-full bg-[#F7F3EC] py-16 sm:py-20 lg:py-28 border-b border-[#DDD5C5]">
      <Container>
        
        {/* Section Header */}
        <SectionHeader
          numeral="IX."
          title="Our Story"
          subcopy="The artisanal philosophies and heritage workshops behind Ashley's."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column (5 Cols): Atelier Photograph in Double-Rule Frame */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
            <div className="w-full max-w-[480px]">
              <DoubleRuleFrame offset={0}>
                <div className="relative aspect-[4/5] w-full bg-[#16130F] overflow-hidden group">
                  <Image
                    src="https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80"
                    alt="Master Handloom Weavers, Lahore Atelier"
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16130F]/60 via-transparent to-transparent pointer-events-none" />
                </div>
              </DoubleRuleFrame>
              <div className="mt-8">
                <PlateCaption plate="IX" title="Master Guild Handlooms" subline="Lahore & Swat Archival Workrooms" />
              </div>
            </div>
          </div>

          {/* Right Column (7 Cols): Narrative Prose & Pull-Quote */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#7F5F33] font-semibold mb-3">
              Artisanal Provenance · Est. 2026
            </span>

            <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[#16130F] leading-[1.1] mb-6">
              The Pursuit of Quiet Excellence
            </h3>

            {/* Pull Quote with Brass Left Border */}
            <div className="border-l-2 border-[#B08D4F] pl-6 my-6">
              <p className="font-serif italic text-xl sm:text-2xl text-[#16130F] leading-snug">
                &ldquo;True luxury does not clamor for attention. It reveals itself in the cool touch of Giza cotton, the weight of hand-spun raw silk, and the quiet dignity of flawless finish.&rdquo;
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-base font-sans text-[#4F4A42] font-light leading-relaxed max-w-[62ch] mb-8">
              <p>
                Ashley&apos;s was conceived as a collector’s sanctuary—a deliberate repudiation of disposable fashion and synthetic uniformity. We partner directly with multigenerational weaving families in Swat, traditional brass founders in Gujranwala, and certified master parfumeurs in Lahore.
              </p>
              <p>
                By commissioning strictly limited drops rather than warehousing speculative mass runs, we preserve the dignity of slow craftsmanship while delivering authentic couture materials at uncompromising, transparent valuations.
              </p>
            </div>

            {/* Signature & CTAs */}
            <div className="pt-6 border-t border-[#DDD5C5] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <span className="font-serif italic text-2xl text-[#16130F] block">
                  The Curatorial Board
                </span>
                <span className="text-xs font-mono text-[#675F54] uppercase tracking-wider">
                  Ashley&apos;s Lahore Atelier
                </span>
              </div>

              <Button href="/collections" variant="secondary" size="md">
                Read Full Manifesto →
              </Button>
            </div>

          </div>

        </div>

        {/* Interactive Provenance Map: Alexandria -> Swat -> Gujranwala -> Lahore */}
        <ProvenanceMap />

      </Container>
    </section>
  );
}
