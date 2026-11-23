import Container from "@/components/ui/Container";

/**
 * ProductSkeleton (Spec LD-2)
 * Mirrors the exact 7/5 desktop gallery + buy-box grid layout with Container 64px gutters.
 * Provides a pixel-precise loading state for Suspense without cumulative layout shift.
 */
export default function ProductSkeleton() {
  return (
    <div className="w-full animate-pulse" aria-busy="true" aria-label="Loading product details">
      <Container className="w-full flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
        {/* LEFT COLUMN: 4:5 Master Gallery Plate */}
        <div className="w-full lg:w-[52%] xl:w-[50%] flex flex-col">
          <div className="relative w-full max-w-[340px] lg:max-w-[360px] xl:max-w-[370px] mx-auto lg:mx-0">
            {/* Gallery Image Skeleton (4:5 Aspect Ratio with double rule frame) */}
            <div className="relative aspect-[4/5] w-full max-h-[425px] lg:max-h-[450px] xl:max-h-[462px] bg-[#E6DFD0] border border-[#DDD5C5]">
              <div className="absolute inset-2 border border-[#DDD5C5]/60 pointer-events-none" />
              {/* Lot Chip Placeholder */}
              <div className="absolute top-4 left-4 h-6 w-20 bg-[#DDD5C5]" />
              {/* Wishlist Button Placeholder */}
              <div className="absolute top-4 right-4 h-10 w-10 bg-[#DDD5C5]" />
            </div>

            {/* Museum Plate Caption Placeholder */}
            <div className="mt-8 mb-4 space-y-2">
              <div className="h-3 w-16 bg-[#E6DFD0]" />
              <div className="h-5 w-48 sm:w-64 bg-[#E6DFD0]" />
              <div className="h-3 w-40 bg-[#E6DFD0]" />
            </div>

            {/* Thumbnails Rail Placeholder */}
            <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex-shrink-0 w-16 xl:w-20 aspect-[4/5] bg-[#E6DFD0] border border-[#DDD5C5]"
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Editorial Product Dossier */}
        <div className="w-full lg:w-[48%] xl:w-[50%] flex flex-col lg:sticky lg:top-24">
          {/* Eyebrow & Provenance */}
          <div className="flex items-center gap-2 mb-2">
            <div className="h-3 w-28 bg-[#E6DFD0]" />
            <div className="h-3 w-2 bg-[#DDD5C5]" />
            <div className="h-3 w-16 bg-[#E6DFD0]" />
          </div>

          {/* Master H1 */}
          <div className="space-y-2 mb-4">
            <div className="h-9 sm:h-11 w-4/5 bg-[#E6DFD0]" />
            <div className="h-9 sm:h-11 w-3/5 bg-[#E6DFD0]" />
          </div>

          {/* Pricing & Scarcity */}
          <div className="flex items-baseline gap-4 mb-4">
            <div className="h-9 w-36 bg-[#E6DFD0]" />
            <div className="h-5 w-24 bg-[#E6DFD0]" />
          </div>

          {/* Real Stock Meter Placeholder */}
          <div className="mb-6 p-3.5 bg-[#EFE9DE] border border-[#DDD5C5] space-y-2">
            <div className="h-3 w-32 bg-[#E6DFD0]" />
            <div className="h-1.5 w-full bg-[#E6DFD0]" />
          </div>

          {/* Description Placeholder */}
          <div className="space-y-2 mb-6">
            <div className="h-4 w-full bg-[#E6DFD0]" />
            <div className="h-4 w-full bg-[#E6DFD0]" />
            <div className="h-4 w-2/3 bg-[#E6DFD0]" />
          </div>

          <div className="w-full h-px bg-[#DDD5C5] mb-6" />

          {/* Variant Selectors Placeholder */}
          <div className="flex flex-col gap-3 mb-8">
            <div className="h-3 w-24 bg-[#E6DFD0]" />
            <div className="flex gap-2">
              <div className="h-9 w-24 bg-[#E6DFD0] border border-[#DDD5C5]" />
              <div className="h-9 w-28 bg-[#E6DFD0] border border-[#DDD5C5]" />
              <div className="h-9 w-24 bg-[#E6DFD0] border border-[#DDD5C5]" />
            </div>
          </div>

          {/* Primary Action Buttons (52px Height) */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8 w-full">
            <div className="h-[52px] w-32 bg-[#E6DFD0] border border-[#DDD5C5] shrink-0" />
            <div className="flex-1 h-[52px] bg-[#E6DFD0] border border-[#DDD5C5]" />
          </div>

          {/* Archival Trust Pillars Placeholder */}
          <div className="p-4 bg-[#EFE9DE] border border-[#DDD5C5] mb-8 space-y-2.5">
            <div className="h-3 w-3/4 bg-[#E6DFD0]" />
            <div className="h-3 w-5/6 bg-[#E6DFD0]" />
            <div className="h-3 w-2/3 bg-[#E6DFD0]" />
          </div>

          {/* Accordions Placeholder */}
          <div className="flex flex-col border-t border-[#DDD5C5]">
            <div className="py-4 border-b border-[#DDD5C5] flex justify-between items-center">
              <div className="h-4 w-40 bg-[#E6DFD0]" />
              <div className="h-4 w-4 bg-[#E6DFD0]" />
            </div>
            <div className="py-4 border-b border-[#DDD5C5] flex justify-between items-center">
              <div className="h-4 w-36 bg-[#E6DFD0]" />
              <div className="h-4 w-4 bg-[#E6DFD0]" />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
