"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import SearchPalette from "./SearchPalette";
import PlateCaption from "@/components/ui/PlateCaption";
import Container from "@/components/ui/Container";

/**
 * Header ("The Catalogue")
 * Spec §5.1 / B-1..B-6:
 * - Sticky height: 72px desktop / 56px mobile (shrinks to 64px on 80px scroll).
 * - 3-zone layout: 1fr auto 1fr.
 * - Wordmark 30px display serif without tagline clutter.
 * - Hover-intent mega menu (120ms enter, 200ms close grace, Esc dismiss).
 * - Static SSR account icon (no hydration skeleton pop-in).
 * - Live wishlist & cart badge counters (18px circle, 11px/600 text).
 * - Min 44x44px touch targets on all interactive controls.
 */
export default function Header({
  categories = [],
  totalProductsCount = 0,
  featuredProducts = [],
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null); // 'shop' | 'collections' | null
  const [mounted, setMounted] = useState(false);

  const menuTimeoutRef = useRef(null);

  const isNavActive = (href) => {
    if (!pathname) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Cart & Wishlist Stores
  const cartItems = useCartStore((state) => state.items);
  const toggleCart = useCartStore((state) => state.toggleCart);
  const wishlistItems = useWishlistStore((state) => state.items);

  // Scroll listener for 72px -> 64px header shrink
  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Global search shortcut (Cmd+K / custom event)
  useEffect(() => {
    const handleOpenSearch = () => setIsSearchOpen(true);
    document.addEventListener("open-search", handleOpenSearch);
    return () => document.removeEventListener("open-search", handleOpenSearch);
  }, []);

  // Keyboard accessibility for mega menu (Esc closes)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && activeMenu) {
        setActiveMenu(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeMenu]);

  // Lock body scroll on mobile drawer open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // Hover-intent handlers (120ms enter delay, 200ms close grace)
  const handleMouseEnter = (menuName) => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    menuTimeoutRef.current = setTimeout(() => {
      setActiveMenu(menuName);
    }, 120);
  };

  const handleMouseLeave = () => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    menuTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 200);
  };

  const cartCount = mounted
    ? cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0)
    : 0;
  const wishlistCount = mounted ? wishlistItems.length : 0;

  // Filter out any dummy collections
  const curatedCategories = categories.filter(
    (c) => c.slug && !c.slug.toLowerCase().includes("test")
  );

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-[#F7F3EC] border-b border-[#DDD5C5] transition-all duration-200 ${
          isScrolled ? "h-16 shadow-xs" : "h-14 lg:h-[72px]"
        }`}
      >
        <Container as="div" className="h-full flex items-center justify-between">
          
          {/* Zone 1: Mobile Hamburger & Left Desktop Wordmark */}
          <div className="flex items-center gap-4 flex-1">
            {/* Mobile Hamburger Button (44x44px touch target) */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-11 h-11 -ml-2 flex flex-col justify-center items-center gap-1.5 text-[#16130F] focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              <span className="w-5 h-[1.5px] bg-current" />
              <span className="w-5 h-[1.5px] bg-current" />
              <span className="w-3.5 self-start ml-3 h-[1.5px] bg-current" />
            </button>

            {/* Desktop Brand Wordmark (30px weight 500 display serif without tagline) */}
            <Link
              href="/"
              className="group inline-flex items-baseline focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              <span className="font-serif text-[28px] sm:text-[30px] lg:text-[32px] font-medium tracking-tight text-[#16130F] leading-none transition-opacity group-hover:opacity-85">
                Ashley&apos;s
              </span>
            </Link>
          </div>

          {/* Zone 2: Center Desktop Navigation (13px/500 uppercase 0.12em) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center justify-center space-x-8 xl:space-x-10 text-[13px] font-sans font-medium uppercase tracking-[0.12em] text-[#16130F]"
          >
            {/* Mega Menu Trigger: SHOP */}
            <div
              className={`relative py-6 ${
                isNavActive("/all-products") ? "border-b-2 border-[#16130F] text-[#16130F]" : ""
              }`}
              onMouseEnter={() => handleMouseEnter("shop")}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                aria-expanded={activeMenu === "shop"}
                className="inline-flex items-center gap-1.5 uppercase font-medium hover:text-[#7F5F33] transition-colors focus-visible:outline-2 focus-visible:outline-[#16130F]"
              >
                <span>SHOP</span>
                <svg
                  className={`w-3 h-3 text-[#675F54] transition-transform duration-200 ${
                    activeMenu === "shop" ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
            </div>

            {/* Link: COLLECTIONS (G-5: Active State) */}
            <Link
              href="/collections"
              aria-current={isNavActive("/collections") ? "page" : undefined}
              className={`hover:text-[#7F5F33] uppercase transition-colors py-6 focus-visible:outline-2 focus-visible:outline-[#16130F] ${
                isNavActive("/collections") ? "border-b-2 border-[#16130F] text-[#16130F]" : ""
              }`}
            >
              COLLECTIONS
            </Link>

            {/* Link: THE DROP (G-5: Active State) */}
            <Link
              href="/all-products"
              aria-current={pathname === "/all-products" ? "page" : undefined}
              className={`hover:text-[#7F5F33] uppercase transition-colors py-6 flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#16130F] ${
                pathname === "/all-products" ? "border-b-2 border-[#16130F] text-[#16130F]" : ""
              }`}
            >
              <span>THE DROP</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#1F6B4A]" />
            </Link>

            {/* Link: OUR STORY */}
            <Link
              href="/#story"
              className="hover:text-[#7F5F33] uppercase transition-colors py-6 focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              OUR STORY
            </Link>

            {/* Link: DIRECTORY */}
            <Link
              href="/collections"
              className="hover:text-[#7F5F33] uppercase transition-colors py-6 focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              DIRECTORY
            </Link>
          </nav>

          {/* Zone 3: Right Action Icons (44x44px touch targets) */}
          <div className="flex items-center justify-end space-x-1 sm:space-x-2 flex-1">
            
            {/* Search Icon */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search catalogue"
              className="w-11 h-11 flex items-center justify-center text-[#16130F] hover:text-[#7F5F33] transition-colors focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            {/* Wishlist Icon with Dynamic Animated Badge (Spec H-3) */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="relative w-11 h-11 flex items-center justify-center text-[#16130F] hover:text-[#7F5F33] transition-colors focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishlistCount > 0 && (
                <span
                  key={`wishlist-badge-${wishlistCount}`}
                  aria-live="polite"
                  className="absolute top-2 right-2 min-w-[18px] h-[18px] px-1 bg-[#16130F] text-[#F7F3EC] text-[10px] font-mono font-semibold flex items-center justify-center leading-none border border-[#F7F3EC] transition-transform duration-200 animate-in zoom-in-75"
                >
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Account Icon (Rendered Static SSR to avoid hydration pop-in) */}
            <Link
              href={status === "authenticated" ? "/account" : "/login"}
              aria-label={status === "authenticated" ? "Account dashboard" : "Log in"}
              className="hidden sm:flex relative w-11 h-11 items-center justify-center text-[#16130F] hover:text-[#7F5F33] transition-colors focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              {status === "authenticated" && session?.user?.image ? (
                <img
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  className="w-5 h-5 rounded-full object-cover border border-[#DDD5C5]"
                />
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
              {status === "authenticated" && !session?.user?.image && (
                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-[#1F6B4A] rounded-full border border-white" />
              )}
            </Link>

            {/* Cart / Shopping Bag with Dynamic Animated Counter (Spec H-3) */}
            <button
              type="button"
              onClick={toggleCart}
              aria-label={`Shopping bag, ${cartCount} items`}
              className="relative w-11 h-11 flex items-center justify-center text-[#16130F] hover:text-[#7F5F33] transition-colors focus-visible:outline-2 focus-visible:outline-[#16130F]"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartCount > 0 && (
                <span
                  key={`cart-badge-${cartCount}`}
                  aria-live="polite"
                  className="absolute top-2 right-2 min-w-[18px] h-[18px] px-1 bg-[#16130F] text-[#F7F3EC] text-[10px] font-mono font-semibold flex items-center justify-center leading-none border border-[#F7F3EC] transition-transform duration-200 animate-in zoom-in-75"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </Container>

        {/* Mega Menu Scrim Backdrop (Spec H-4) */}
        {activeMenu === "shop" && (
          <div
            className={`fixed inset-0 bg-[#16130F]/25 backdrop-blur-[2px] z-40 transition-opacity duration-200 ${
              isScrolled ? "top-16" : "top-14 lg:top-[72px]"
            }`}
            onClick={() => setActiveMenu(null)}
            aria-hidden="true"
          />
        )}

        {/* Mega Menu Panel (Spec §5.1, §5.5 & H-4) */}
        {activeMenu === "shop" && (
          <div
            className="absolute top-full left-0 w-full bg-white border-b border-[#DDD5C5] shadow-2xl transition-all duration-200 z-50 animate-in fade-in slide-in-from-top-1"
            onMouseEnter={() => handleMouseEnter("shop")}
            onMouseLeave={handleMouseLeave}
          >
            <Container className="py-10 grid grid-cols-12 gap-8 items-start">
              
              {/* Col A (3/12): Curated Categories - G-4: Clean without Roman numerals */}
              <div className="col-span-3 border-r border-[#DDD5C5]/70 pr-6">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7F5F33] font-semibold block mb-4">
                  Departments
                </span>
                <ul className="space-y-2.5 text-[14px] font-sans">
                  <li>
                    <Link
                      href="/all-products"
                      onClick={() => setActiveMenu(null)}
                      className="text-[#16130F] font-semibold hover:text-[#7F5F33] transition-colors flex items-center justify-between"
                    >
                      <span>Shop Everything</span>
                      <span className="text-xs text-[#675F54]">→</span>
                    </Link>
                  </li>
                  {curatedCategories.slice(0, 6).map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/collections/${cat.slug}`}
                        onClick={() => setActiveMenu(null)}
                        className="text-[#4F4A42] hover:text-[#16130F] transition-colors"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/collections"
                      onClick={() => setActiveMenu(null)}
                      className="text-[#7F5F33] text-xs font-semibold uppercase tracking-wider hover:underline pt-2 inline-block"
                    >
                      All Collections →
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col B (3/12): Shop by Budget & Gifting - G-4: Clean without Roman numerals */}
              <div className="col-span-3 border-r border-[#DDD5C5]/70 pr-6">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#7F5F33] font-semibold block mb-4">
                  By Budget
                </span>
                <ul className="space-y-2.5 text-[14px] font-sans text-[#4F4A42]">
                  <li>
                    <Link
                      href="/all-products?max=10000"
                      onClick={() => setActiveMenu(null)}
                      className="hover:text-[#16130F] transition-colors"
                    >
                      Under Rs. 10,000
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/all-products?min=10000&max=25000"
                      onClick={() => setActiveMenu(null)}
                      className="hover:text-[#16130F] transition-colors"
                    >
                      Rs. 10,000 – 25,000
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/all-products?min=25000"
                      onClick={() => setActiveMenu(null)}
                      className="hover:text-[#16130F] transition-colors"
                    >
                      Rs. 25,000+ (Haute Collectibles)
                    </Link>
                  </li>
                  <li className="pt-3 border-t border-[#DDD5C5]/50">
                    <Link
                      href="/all-products?tag=gifting"
                      onClick={() => setActiveMenu(null)}
                      className="text-[#16130F] font-medium hover:text-[#7F5F33] transition-colors"
                    >
                      Curated Gifting Guide
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col C–D (6/12): Editorial Promo Cards (3:4 Ratio) */}
              <div className="col-span-6 grid grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <div className="relative aspect-[3/4] w-full bg-[#EFE9DE] border border-[#DDD5C5] overflow-hidden group">
                    <img
                      src="/logo.png"
                      alt="The Autumn Drop"
                      className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                      <span className="text-white text-xs font-serif">Drop No. 07</span>
                    </div>
                  </div>
                  <PlateCaption plate="I" title="The Autumn Drop" subline="Limited Run Textiles" />
                </div>

                <div className="flex flex-col">
                  <div className="relative aspect-[3/4] w-full bg-[#EFE9DE] border border-[#DDD5C5] overflow-hidden group">
                    <img
                      src="/logo.png"
                      alt="Haute Parfumerie"
                      className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4">
                      <span className="text-white text-xs font-serif">Pure Attars</span>
                    </div>
                  </div>
                  <PlateCaption plate="II" title="Haute Parfumerie" subline="Pure Dehn Al Oudh" />
                </div>
              </div>

            </Container>
          </div>
        )}
      </header>

      {/* Mobile Drawer (Spec §5.1) */}
      <div
        className={`fixed inset-0 z-[100] lg:hidden transition-all duration-300 ${
          isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Drawer Content (88vw, max 400px) */}
        <div
          className={`relative z-10 w-[88vw] max-w-[400px] h-full bg-[#F7F3EC] flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Top */}
          <div className="p-6 border-b border-[#DDD5C5] flex items-center justify-between">
            <span className="font-serif text-2xl text-[#16130F]">Ashley&apos;s</span>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close navigation"
              className="w-10 h-10 flex items-center justify-center text-[#16130F] hover:text-[#7F5F33]"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Drawer Links */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="space-y-4 text-base font-sans font-medium text-[#16130F]">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 hover:text-[#7F5F33]"
              >
                Home
              </Link>
              <Link
                href="/all-products"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 hover:text-[#7F5F33]"
              >
                The Drop (Shop All)
              </Link>
              <Link
                href="/collections"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 hover:text-[#7F5F33]"
              >
                Curated Collections
              </Link>
              <Link
                href="/#story"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 hover:text-[#7F5F33]"
              >
                Our Story
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 hover:text-[#7F5F33] flex items-center justify-between"
              >
                <span>My Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="text-xs font-mono font-semibold bg-[#16130F] text-[#F7F3EC] px-2 py-0.5">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-1 hover:text-[#7F5F33]"
              >
                Contact
              </Link>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-6 bg-[#EFE9DE] border-t border-[#DDD5C5] text-xs text-[#4F4A42]">
            <p className="font-semibold text-[#16130F] mb-1">Customer Care</p>
            <p>Mon – Sat · 10am to 7pm PKT</p>
            <div className="mt-4 pt-3 border-t border-[#DDD5C5]/70 flex items-center justify-between">
              <Link
                href={status === "authenticated" ? "/account" : "/login"}
                onClick={() => setIsMobileMenuOpen(false)}
                className="font-semibold uppercase tracking-wider text-[#16130F] hover:underline"
              >
                {status === "authenticated" ? "Account Dashboard" : "Sign In / Register"}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Global Search Palette / Overlay */}
      <SearchPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
