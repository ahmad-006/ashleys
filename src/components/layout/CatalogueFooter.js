import Link from "next/link";
import Container from "@/components/ui/Container";

/**
 * CatalogueFooter
 * Spec §5.14 & FT-1..FT-6:
 * - Background: --forest (#1D2A24) continuous with newsletter.
 * - 4 clean columns without Roman numerals (Departments, Customer Care, Concierge).
 * - Real semantic contact info and WhatsApp concierge.
 * - Pakistani payment badges (COD, Bank Transfer, Card).
 * - Faint 20vw display wordmark watermark at bottom.
 */
export default function CatalogueFooter() {
  const currentYear = 2026;

  return (
    <footer className="w-full bg-[#1D2A24] text-[#F7F3EC] relative overflow-hidden pt-16 sm:pt-20 lg:pt-24 border-t border-[#26362E]">
      <Container className="relative z-10 pb-20">
        
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-white/10">
          
          {/* Brand & Introduction (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between pr-4">
            <div>
              <Link href="/" className="inline-block mb-4">
                <span className="font-serif text-3xl sm:text-4xl text-[#F7F3EC] tracking-tight">
                  Ashley&apos;s
                </span>
              </Link>
              <p className="text-xs sm:text-[13px] font-sans text-stone-300 font-light leading-relaxed max-w-sm mb-6">
                A collector&apos;s catalogue of limited drops, rare Egyptian cottons, pure Swati wools, and distilled Taif attars. Designed and curated in Pakistan.
              </p>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#1F6B4A]" />
              <span className="text-xs font-mono text-stone-300">
                Lahore Atelier · Drop No. 07 Active
              </span>
            </div>
          </div>

          {/* Col 2: Shop (2 Cols) - G-4: Clean header without Roman numerals */}
          <div className="lg:col-span-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B08D4F] font-semibold block mb-4">
              Departments
            </span>
            <ul className="space-y-2.5 text-xs sm:text-[13px] font-sans text-stone-300">
              <li>
                <Link href="/all-products" className="hover:text-white transition-colors">
                  Shop All Lots
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-white transition-colors">
                  Curated Collections
                </Link>
              </li>
              <li>
                <Link href="/all-products?tag=vault" className="hover:text-[#B08D4F] transition-colors">
                  The Vault (Rare Pieces)
                </Link>
              </li>
              <li>
                <Link href="/all-products?max=10000" className="hover:text-white transition-colors">
                  Under Rs. 10,000
                </Link>
              </li>
              <li>
                <Link href="/all-products?min=25000" className="hover:text-white transition-colors">
                  Masterpiece Collectibles
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care (3 Cols) - G-4: Clean header without Roman numerals */}
          <div className="lg:col-span-3">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B08D4F] font-semibold block mb-4">
              Customer Care
            </span>
            <ul className="space-y-2.5 text-xs sm:text-[13px] font-sans text-stone-300">
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Complimentary Nationwide Shipping
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Authenticity Provenance Guarantee
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  7-Day Return & Exchange Policy
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Atelier & Concierge (3 Cols) - G-4: Clean header without Roman numerals */}
          <div className="lg:col-span-3">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B08D4F] font-semibold block mb-4">
              Concierge & Atelier
            </span>
            <p className="text-xs sm:text-[13px] text-stone-300 font-light leading-relaxed mb-4">
              Gulberg III, Lahore, Pakistan<br />
              Mon – Sat · 10:00 AM – 7:00 PM PKT
            </p>
            <p className="text-xs text-stone-300 font-light mb-4">
              Direct Inquiries:{" "}
              <a
                href="mailto:patrons@ashleys.pk"
                className="text-white font-mono hover:text-[#B08D4F] transition-colors underline-offset-4 hover:underline"
              >
                patrons@ashleys.pk
              </a>
            </p>
            <Link
              href="https://wa.me/923000000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#B08D4F]/50 text-xs font-sans uppercase tracking-wider text-[#F7F3EC] hover:bg-[#B08D4F] hover:text-[#16130F] transition-all"
            >
              <span>WhatsApp Concierge</span>
              <span>→</span>
            </Link>
          </div>

        </div>

        {/* Bottom Bar: Legal, Payment Marks & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-stone-400 font-sans">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© {currentYear} Ashley&apos;s Ltd. All rights reserved.</span>
            <Link href="/contact" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Terms of Sale
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Shipping & Deliveries
            </Link>
          </div>

          {/* Payment Marks (Pakistan-first) */}
          <div className="flex items-center gap-4 text-[11px] font-mono text-stone-300">
            <span className="border border-white/20 px-2 py-0.5">COD</span>
            <span className="border border-white/20 px-2 py-0.5">Direct Bank</span>
            <span className="border border-white/20 px-2 py-0.5">JazzCash</span>
            <span className="border border-white/20 px-2 py-0.5">Visa / MC</span>
          </div>
        </div>

      </Container>

      {/* Architectural Watermark at the Very Bottom (Spec §5.14: 20vw, 6% opacity) */}
      <div className="w-full overflow-hidden select-none pointer-events-none flex justify-center -mb-8 sm:-mb-14">
        <span className="font-serif text-[18vw] font-normal leading-none text-white/[0.04] tracking-tighter whitespace-nowrap">
          Ashley&apos;s
        </span>
      </div>
    </footer>
  );
}
