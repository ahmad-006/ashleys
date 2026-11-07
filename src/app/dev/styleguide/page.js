import Link from 'next/link';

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

  const statusTokens = [
    { name: "Sale / Discount", fg: "#A8231B", bg: "#F9E6E3", label: "Sale −37%" },
    { name: "Low Stock Alert", fg: "#7A4F00", bg: "#FBEFD3", label: "Only 3 left" },
    { name: "Verified / In Stock", fg: "#1F6B4A", bg: "#E1F0E7", label: "In Stock" },
  ];

  return (
    <div className="w-full min-h-screen bg-[#F7F3EC] text-[#16130F] py-16 px-6 sm:px-12 lg:px-20 font-sans">
      <div className="max-w-[1240px] mx-auto">
        
        {/* Header */}
        <div className="border-b border-[#DDD5C5] pb-8 mb-16">
          <span className="text-xs uppercase tracking-[0.2em] font-medium text-[#7F5F33] block mb-2">Internal Specification</span>
          <h1 className="font-serif text-5xl md:text-6xl text-[#16130F] font-normal tracking-tight">The Catalogue — Styleguide</h1>
          <p className="text-[#4F4A42] text-sm md:text-base mt-3 max-w-2xl font-light">
            Design tokens, typography hierarchy, and geometric rules for Ashley's collector auction-house aesthetic.
          </p>
        </div>

        {/* 1. Color Palette Tokens */}
        <section className="mb-20">
          <div className="flex items-center gap-4 mb-8">
            <span className="font-serif italic text-2xl text-[#7F5F33]">I.</span>
            <div className="h-[1px] bg-[#B08D4F] w-24"></div>
            <h2 className="font-serif text-3xl text-[#16130F]">Palette & Tokens</h2>
          </div>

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

          {/* Status Badges */}
          <div className="mt-8 pt-8 border-t border-[#DDD5C5] flex flex-wrap items-center gap-6">
            <span className="text-xs uppercase tracking-widest text-[#675F54]">Status Indicators:</span>
            {statusTokens.map((st) => (
              <span 
                key={st.name} 
                className="px-3 py-1 text-xs uppercase tracking-wider font-semibold"
                style={{ backgroundColor: st.bg, color: st.fg }}
              >
                {st.label}
              </span>
            ))}
          </div>
        </section>

        {/* 2. Typography Scale */}
        <section className="mb-20">
          <div className="flex items-center gap-4 mb-8">
            <span className="font-serif italic text-2xl text-[#7F5F33]">II.</span>
            <div className="h-[1px] bg-[#B08D4F] w-24"></div>
            <h2 className="font-serif text-3xl text-[#16130F]">Typography Scale</h2>
          </div>

          <div className="border border-[#DDD5C5] bg-white p-8 space-y-10">
            <div className="border-b border-[#DDD5C5] pb-6">
              <span className="text-xs font-mono text-[#675F54] block mb-2">Hero H1 Display · Cormorant Garamond 76/76</span>
              <p className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[76px] leading-[1.0] text-[#16130F]">
                Quality worth <em className="italic">finding.</em>
              </p>
            </div>

            <div className="border-b border-[#DDD5C5] pb-6">
              <span className="text-xs font-mono text-[#675F54] block mb-2">H2 Section · Cormorant Garamond 48/52</span>
              <p className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#16130F]">
                Plate I — The Autumn Drop No. 07
              </p>
            </div>

            <div className="border-b border-[#DDD5C5] pb-6">
              <span className="text-xs font-mono text-[#675F54] block mb-2">H3 Card & Tile · Cormorant Garamond 30/34</span>
              <p className="font-serif text-2xl sm:text-3xl text-[#16130F]">
                Pure Giza Egyptian Cotton Suite
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-[#DDD5C5] pb-6">
              <div>
                <span className="text-xs font-mono text-[#675F54] block mb-2">Eyebrow · Inter 12/16 Uppercase 0.14em</span>
                <p className="text-xs uppercase tracking-[0.14em] font-semibold text-[#16130F]">
                  Limited Edition Drop · 120 Units Worldwide
                </p>
              </div>
              <div>
                <span className="text-xs font-mono text-[#675F54] block mb-2">Plate Caption · Inter 13/18 in Ink-3</span>
                <p className="text-[13px] text-[#675F54] font-normal leading-relaxed">
                  Plate III — Hand-loomed raw silk with heritage brass hardware, Lahore Atelier.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <span className="text-xs font-mono text-[#675F54] block mb-2">Lot Number · Tabular Numerals</span>
                <p className="font-mono text-sm tracking-wider text-[#675F54] tabular-nums font-semibold">
                  No. 042 / Lot #708
                </p>
              </div>
              <div>
                <span className="text-xs font-mono text-[#675F54] block mb-2">Price Block · Tabular Numerals</span>
                <p className="text-base font-semibold text-[#16130F] tabular-nums">
                  Rs. 18,500 <span className="line-through text-sm font-normal text-[#675F54] ml-2">Rs. 24,000</span>
                </p>
              </div>
              <div>
                <span className="text-xs font-mono text-[#675F54] block mb-2">Micro Badge · 11px Uppercase</span>
                <span className="inline-block px-2.5 py-1 text-[11px] uppercase tracking-[0.08em] font-semibold bg-[#16130F] text-[#F7F3EC]">
                  Low Stock
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Signature Devices: Double-Rule Frame */}
        <section className="mb-20">
          <div className="flex items-center gap-4 mb-8">
            <span className="font-serif italic text-2xl text-[#7F5F33]">III.</span>
            <div className="h-[1px] bg-[#B08D4F] w-24"></div>
            <h2 className="font-serif text-3xl text-[#16130F]">Signature Double-Rule Frame</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="p-8 bg-white border border-[#DDD5C5]">
              <p className="text-sm text-[#4F4A42] mb-6">
                The double-rule frame is a hallmark of auction-house catalogues. It features a 1px ink line with an offset 1px brass line spaced 4px apart, creating tactile depth.
              </p>
              
              <div className="relative mx-auto max-w-[280px] aspect-[4/5] bg-[#EFE9DE] p-4 flex flex-col justify-end">
                {/* Double Rule Outer Container */}
                <div className="absolute inset-2 border border-[#16130F] pointer-events-none">
                  <div className="absolute inset-1 border border-[#B08D4F] pointer-events-none"></div>
                </div>
                <div className="relative z-10 bg-white/90 p-3">
                  <span className="text-[11px] font-mono text-[#675F54] block">No. 001</span>
                  <p className="font-serif text-lg text-[#16130F]">Museum Plate Mockup</p>
                </div>
              </div>
            </div>

            {/* The Vault Dark Preview */}
            <div className="p-8 bg-[#1D2A24] text-[#F7F3EC] border border-[#26362E]">
              <span className="text-xs uppercase tracking-[0.2em] text-[#B08D4F] font-semibold block mb-2">The Vault Tone</span>
              <h3 className="font-serif text-3xl text-white mb-4">Deep Forest & Brass</h3>
              <p className="text-sm text-stone-300 font-light leading-relaxed mb-6">
                Used strictly for Section IV (The Vault), Section 13 (The Drop List), and Section 14 (Footer) to create an arresting 7% cadence shift across the page.
              </p>
              <div className="p-4 border border-[#B08D4F]/40 bg-[#26362E] flex justify-between items-center">
                <div>
                  <span className="font-mono text-xs text-[#B08D4F]">No. 088</span>
                  <p className="font-serif text-lg text-white">Rare Taif Rose Attar</p>
                </div>
                <span className="text-sm font-semibold text-[#B08D4F] tabular-nums">Rs. 32,000</span>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
