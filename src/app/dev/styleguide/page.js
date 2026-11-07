import Link from 'next/link';
import Button from '@/components/ui/Button';
import SectionHeader from '@/components/ui/SectionHeader';
import DoubleRuleFrame from '@/components/ui/DoubleRuleFrame';
import StockMeter from '@/components/ui/StockMeter';
import PlateCaption from '@/components/ui/PlateCaption';
import Badge from '@/components/ui/Badge';
import CatalogueCard from '@/components/products/CatalogueCard';

export const metadata = {
  title: "Ashley's — Design System & Styleguide",
  description: "Internal design tokens, typography scale, and component primitives preview.",
};

export default function StyleguidePage() {
  const colorTokens = [
    { name: "Paper (Canvas)", token: "--paper", hex: "#F7F3EC", usage: "70% dominant page background", dark: false },
    { name: "Paper-2 (Alt)", token: "--paper-2", hex: "#EFE9DE", usage: "Alternate sections, card backdrops", dark: false },
    { name: "Paper-3 (Shimmer)", token: "--paper-3", hex: "#E6DFD0", usage: "Skeleton shimmer, pressed state", dark: false },
    { name: "Ink (Primary)", token: "--ink", hex: "#16130F", usage: "20% text, primary buttons, headers", dark: true },
    { name: "Ink-2 (Secondary)", token: "--ink-2", hex: "#4F4A42", usage: "Body copy (≥7:1 contrast)", dark: true },
    { name: "Ink-3 (Tertiary)", token: "--ink-3", hex: "#675F54", usage: "Captions, lot numbers (≥5:1 contrast)", dark: true },
    { name: "Line (Hairlines)", token: "--line", hex: "#DDD5C5", usage: "1px rules and dividers", dark: false },
    { name: "Forest (The Vault)", token: "--forest", hex: "#1D2A24", usage: "7% dark vault, newsletter, footer", dark: true },
    { name: "Forest-2 (Surface)", token: "--forest-2", hex: "#26362E", usage: "Dark card surfaces in The Vault", dark: true },
    { name: "Brass (Ornament)", token: "--brass", hex: "#B08D4F", usage: "Rules, numerals ON DARK", dark: false },
    { name: "Brass-Text (Paper)", token: "--brass-text", hex: "#7F5F33", usage: "Brass numerals on paper (≥4.6:1 WCAG AA)", dark: true },
  ];

  const sampleProduct = {
    id: "demo-sku-01",
    lotNumber: 42,
    name: "Royal Latha Egyptian Cotton Suit Fabric",
    slug: "royal-latha-egyptian-cotton",
    brand: "Heritage Weaves",
    price: 18500,
    compareAtPrice: 24000,
    inventoryCount: 4,
    isFeatured: true,
    imageUrl: "/logo.png",
  };

  return (
    <div className="w-full min-h-screen bg-[#F7F3EC] text-[#16130F] py-16 px-6 sm:px-12 lg:px-20 font-sans">
      <div className="max-w-[1240px] mx-auto">
        
        {/* Header */}
        <div className="border-b border-[#DDD5C5] pb-8 mb-16">
          <span className="text-xs uppercase tracking-[0.2em] font-medium text-[#7F5F33] block mb-2">Internal Specification</span>
          <h1 className="font-serif text-5xl md:text-6xl text-[#16130F] font-normal tracking-tight">The Catalogue — Styleguide</h1>
          <p className="text-[#4F4A42] text-sm md:text-base mt-3 max-w-2xl font-light">
            Design tokens, typography hierarchy, and component primitives for Ashley's collector auction-house aesthetic.
          </p>
        </div>

        {/* 1. Palette & Tokens */}
        <section className="mb-20">
          <SectionHeader numeral="I." title="Palette & Design Tokens" subcopy="Strict 70% paper · 20% ink · 7% forest · 3% brass ratio." />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {colorTokens.map((item) => (
              <div key={item.token} className="border border-[#DDD5C5] bg-white p-4 flex flex-col justify-between">
                <div 
                  className="w-full h-24 mb-3 border border-black/10 flex items-center justify-center font-mono text-xs"
                  style={{ backgroundColor: item.hex, color: item.dark ? '#F7F3EC' : '#16130F' }}
                >
                  {item.hex}
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-[#16130F]">{item.name}</h4>
                  <p className="font-mono text-xs text-[#675F54] mt-0.5">{item.token}</p>
                  <p className="text-xs text-[#4F4A42] mt-2 font-light">{item.usage}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Button System */}
        <section className="mb-20">
          <SectionHeader numeral="II." title="Button Primitive System" subcopy="Spec §6.2: 0px border-radius, 13px/600 uppercase 0.1em tracking. Heights: 52 / 44 / 36." />

          <div className="border border-[#DDD5C5] bg-white p-8 space-y-8">
            <div>
              <span className="text-xs font-mono text-[#675F54] block mb-3">Variants (Size: md 44px)</span>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary">Primary Button</Button>
                <Button variant="secondary">Secondary Button</Button>
                <Button variant="brass">The Drop List (Brass)</Button>
                <Button variant="light">Light Variant</Button>
                <Button variant="tertiary">Tertiary Link →</Button>
              </div>
            </div>

            <div className="pt-6 border-t border-[#DDD5C5]">
              <span className="text-xs font-mono text-[#675F54] block mb-3">Heights Scale (lg: 52px · md: 44px · sm: 36px)</span>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary" size="lg">Large (52px Hero)</Button>
                <Button variant="primary" size="md">Medium (44px Default)</Button>
                <Button variant="primary" size="sm">Small (36px Secondary)</Button>
                <Button variant="primary" loading>Loading State</Button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Badges & Stock Meter */}
        <section className="mb-20">
          <SectionHeader numeral="III." title="Badges & Scarcity Meters" subcopy="Spec §5.3 / §6.3: True inventory data, single badge priority, 2px progress tracks." />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-white border border-[#DDD5C5]">
              <h3 className="font-serif text-xl text-[#16130F] mb-4">Badge Hierarchy</h3>
              <div className="flex flex-wrap items-center gap-3">
                <Badge type="sold_out" />
                <Badge type="sale" discountPercent={37} />
                <Badge type="low" remaining={3} />
                <Badge type="new" />
              </div>
              <p className="text-xs text-[#675F54] mt-4 font-light">
                Priority: Sold out &gt; Sale (−%) &gt; Low stock (≤ 5) &gt; New. Only one badge rendered per card.
              </p>
            </div>

            <div className="p-8 bg-white border border-[#DDD5C5] flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-xl text-[#16130F] mb-4">Live Stock Meters</h3>
                <StockMeter remaining={38} total={120} className="mb-6" />
                <StockMeter remaining={3} total={15} />
              </div>
              <p className="text-xs text-[#675F54] mt-4 font-light">
                Renders a 2px track with ink fill and WCAG accessible aria-valuenow.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Catalogue Card Showcase */}
        <section className="mb-20">
          <SectionHeader numeral="IV." title="The Catalogue Card" subcopy="Spec §6.1: Lot number, 4:5 vertical portrait, slide-up quick add, and tabular price." />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <CatalogueCard product={sampleProduct} lotNumber={42} />
            <CatalogueCard 
              product={{
                ...sampleProduct,
                id: "demo-sku-02",
                name: "Handmade Peshawari Chappal (Kaptaan Double Sole)",
                price: 12500,
                compareAtPrice: null,
                inventoryCount: 18,
              }} 
              lotNumber={43} 
            />
            <CatalogueCard 
              product={{
                ...sampleProduct,
                id: "demo-sku-03",
                name: "Pure Taif Rose & Ambergris Attar (12ml Flacon)",
                price: 28000,
                compareAtPrice: 35000,
                inventoryCount: 2,
              }} 
              lotNumber={44} 
            />
            <CatalogueCard 
              product={{
                ...sampleProduct,
                id: "demo-sku-04",
                name: "Kashmir Pashmina Hand-Embroidered Tilla Shawl",
                price: 45000,
                compareAtPrice: 55000,
                inventoryCount: 0,
              }} 
              lotNumber={45} 
            />
          </div>
        </section>

        {/* 5. Double-Rule Frame */}
        <section className="mb-20">
          <SectionHeader numeral="V." title="Signature Double-Rule Framing" subcopy="1px ink line with an offset 1px brass line spaced 4px apart." />

          <div className="p-10 bg-white border border-[#DDD5C5] flex flex-col md:flex-row items-center gap-12">
            <div className="w-full max-w-[280px]">
              <DoubleRuleFrame offset={6}>
                <div className="aspect-[4/5] bg-[#EFE9DE] p-6 flex flex-col justify-between">
                  <span className="font-mono text-xs text-[#675F54]">Plate II — Detail</span>
                  <div>
                    <h4 className="font-serif text-xl text-[#16130F]">Museum Framing</h4>
                    <p className="text-xs text-[#4F4A42] mt-1">Framed in tactile ink and brass.</p>
                  </div>
                </div>
              </DoubleRuleFrame>
              <PlateCaption plate="II" title="Heritage Silk & Cashmere Weave" subline="Atelier Collection 2026" />
            </div>

            <div className="flex-1 space-y-4 text-sm text-[#4F4A42] font-light leading-relaxed">
              <p>
                In high-end auction houses, rare items are documented as <em>plates</em> in an archival catalog. Ashley's adopts this classic framing language to elevate every product photograph from a typical e-commerce thumbnail to a curated find.
              </p>
              <p>
                The double rule is rendered programmatically with CSS hairlines, ensuring responsive scaling without layout shift or blurry assets.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
