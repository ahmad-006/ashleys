"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import CatalogueCard from "@/components/products/CatalogueCard";
import AshleysPromise from "@/components/brand/AshleysPromise";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Accordion from "@/components/ui/Accordion";

/**
 * ShopGrid (Spec PL-1 to PL-12)
 * Master Listing & Collection Grid:
 * - PL-1 / PL-2: Toolbar with breadcrumbs, H1, live item count, sort dropdown.
 * - PL-3: Removable active filter chips bar with "Clear all" button.
 * - PL-4 / PL-5: Dedicated sticky desktop filter sidebar with max-height & overflow-y-auto (no offscreen cut-off).
 * - PL-6: Synchronized price range inputs with quick-budget preset pills.
 * - PL-9: Accessible slide-out mobile drawer on <1024px with count badge and sticky Apply CTA.
 * - PL-10: Single-source CatalogueCard integration.
 */
export default function ShopGrid({
  products = [],
  categories = [],
  brands = [],
  totalPages = 1,
  currentPage = 1,
  basePath = "/all-products",
  title = "Shop All",
  subtitle = "Curated Collection",
  hideCategoryFilter = false,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const currentCategory = searchParams.get("category") || "all";
  const currentSort = searchParams.get("sort") || "newest";
  const currentBrand = searchParams.get("brand") || "all";
  const currentMinPrice = searchParams.get("min") || "";
  const currentMaxPrice = searchParams.get("max") || "";
  const currentInStock = searchParams.get("inStock") === "true";

  // Local state for price inputs
  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);

  // Sync state if URL changes externally
  useEffect(() => {
    setMinPrice(currentMinPrice);
    setMaxPrice(currentMaxPrice);
  }, [currentMinPrice, currentMaxPrice]);

  const updateFilters = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== "all") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key !== "page") params.delete("page");

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });

    if (key === "category" || key === "brand") {
      setIsMobileFilterOpen(false);
    }
  };

  const applyPriceFilter = () => {
    const params = new URLSearchParams(searchParams);
    if (minPrice) params.set("min", minPrice);
    else params.delete("min");

    if (maxPrice) params.set("max", maxPrice);
    else params.delete("max");

    params.delete("page");

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  const setPricePreset = (min, max) => {
    setMinPrice(min ? String(min) : "");
    setMaxPrice(max ? String(max) : "");
    const params = new URLSearchParams(searchParams);
    if (min) params.set("min", String(min));
    else params.delete("min");
    if (max) params.set("max", String(max));
    else params.delete("max");
    params.delete("page");

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  const toggleInStock = () => {
    const params = new URLSearchParams(searchParams);
    if (!currentInStock) {
      params.set("inStock", "true");
    } else {
      params.delete("inStock");
    }
    params.delete("page");

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  const removeFilter = (key) => {
    const params = new URLSearchParams(searchParams);
    if (key === "price") {
      params.delete("min");
      params.delete("max");
      setMinPrice("");
      setMaxPrice("");
    } else {
      params.delete(key);
    }
    params.delete("page");

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    if (currentSort !== "newest") params.set("sort", currentSort);
    setMinPrice("");
    setMaxPrice("");

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileFilterOpen]);

  const sortOptions = [
    { value: "newest", label: "Newest Archival Releases" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "name-asc", label: "Name: A to Z" },
  ];

  const activeCategoryObj = categories.find((c) => c.slug === currentCategory);
  const displayTitle = activeCategoryObj ? activeCategoryObj.name : title;

  // Active filter state detection for PL-3 chips
  const hasActiveFilters =
    (currentCategory !== "all" && !hideCategoryFilter) ||
    currentBrand !== "all" ||
    Boolean(currentMinPrice) ||
    Boolean(currentMaxPrice) ||
    currentInStock;

  // Reusable Filter Accordions for Desktop Sidebar and Mobile Drawer
  const renderFilterAccordions = () => (
    <div className="space-y-1 divide-y divide-[#DDD5C5]">
      {/* 1. Sort Accordion */}
      <Accordion title="Order By" defaultOpen={true}>
        <div className="space-y-1 pt-2">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => updateFilters("sort", option.value)}
              className={`w-full text-left px-3 py-2 text-xs font-sans flex items-center justify-between transition-colors cursor-pointer ${
                currentSort === option.value
                  ? "bg-[#EFE9DE] text-[#16130F] font-semibold"
                  : "text-[#4F4A42] hover:bg-white hover:text-[#16130F]"
              }`}
            >
              <span>{option.label}</span>
              {currentSort === option.value && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#16130F]" />
              )}
            </button>
          ))}
        </div>
      </Accordion>

      {/* 2. Department Accordion */}
      {!hideCategoryFilter && categories.length > 0 && (
        <Accordion
          title="Department"
          badge={currentCategory !== "all" ? "1" : null}
          defaultOpen={true}
        >
          <div className="flex flex-col space-y-1 pt-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
            <button
              type="button"
              onClick={() => updateFilters("category", "all")}
              className={`text-left font-sans text-xs transition-colors flex items-center justify-between px-2.5 py-1.5 cursor-pointer ${
                currentCategory === "all"
                  ? "bg-[#EFE9DE] text-[#16130F] font-semibold"
                  : "text-[#4F4A42] hover:bg-white hover:text-[#16130F]"
              }`}
            >
              <span>All Departments</span>
              {currentCategory === "all" && (
                <span className="w-1.5 h-1.5 bg-[#B08D4F]" />
              )}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateFilters("category", cat.slug)}
                className={`text-left font-sans text-xs transition-colors flex items-center justify-between px-2.5 py-1.5 cursor-pointer ${
                  currentCategory === cat.slug
                    ? "bg-[#EFE9DE] text-[#16130F] font-semibold"
                    : "text-[#4F4A42] hover:bg-white hover:text-[#16130F]"
                }`}
              >
                <span>{cat.name}</span>
                {currentCategory === cat.slug && (
                  <span className="w-1.5 h-1.5 bg-[#B08D4F]" />
                )}
              </button>
            ))}
          </div>
        </Accordion>
      )}

      {/* 3. Artisan Guild / Brand Accordion */}
      {brands.length > 0 && (
        <Accordion
          title="Artisan Guild"
          badge={currentBrand !== "all" ? "1" : null}
          defaultOpen={currentBrand !== "all"}
        >
          <div className="flex flex-col space-y-1 pt-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
            <button
              type="button"
              onClick={() => updateFilters("brand", "all")}
              className={`text-left font-sans text-xs transition-colors flex items-center justify-between px-2.5 py-1.5 cursor-pointer ${
                currentBrand === "all"
                  ? "bg-[#EFE9DE] text-[#16130F] font-semibold"
                  : "text-[#4F4A42] hover:bg-white hover:text-[#16130F]"
              }`}
            >
              <span>All Guilds</span>
              {currentBrand === "all" && (
                <span className="w-1.5 h-1.5 bg-[#B08D4F]" />
              )}
            </button>
            {brands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => updateFilters("brand", b)}
                className={`text-left font-sans text-xs transition-colors flex items-center justify-between px-2.5 py-1.5 cursor-pointer ${
                  currentBrand === b
                    ? "bg-[#EFE9DE] text-[#16130F] font-semibold"
                    : "text-[#4F4A42] hover:bg-white hover:text-[#16130F]"
                }`}
              >
                <span>{b}</span>
                {currentBrand === b && (
                  <span className="w-1.5 h-1.5 bg-[#B08D4F]" />
                )}
              </button>
            ))}
          </div>
        </Accordion>
      )}

      {/* 4. Valuation Range (PKR) Accordion */}
      <Accordion
        title="Valuation (PKR)"
        badge={currentMinPrice || currentMaxPrice ? "Active" : null}
        defaultOpen={true}
      >
        <div className="pt-2 space-y-3">
          {/* Quick Budget Tiers */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setPricePreset("", 10000)}
              className={`py-1 text-[11px] font-mono border transition-colors cursor-pointer ${
                currentMaxPrice === "10000" && !currentMinPrice
                  ? "bg-[#16130F] text-[#F7F3EC] border-[#16130F]"
                  : "bg-white border-[#DDD5C5] text-[#16130F] hover:bg-[#EFE9DE]"
              }`}
            >
              &lt; 10k
            </button>
            <button
              type="button"
              onClick={() => setPricePreset(10000, 25000)}
              className={`py-1 text-[11px] font-mono border transition-colors cursor-pointer ${
                currentMinPrice === "10000" && currentMaxPrice === "25000"
                  ? "bg-[#16130F] text-[#F7F3EC] border-[#16130F]"
                  : "bg-white border-[#DDD5C5] text-[#16130F] hover:bg-[#EFE9DE]"
              }`}
            >
              10k–25k
            </button>
            <button
              type="button"
              onClick={() => setPricePreset(25000, "")}
              className={`py-1 text-[11px] font-mono border transition-colors cursor-pointer ${
                currentMinPrice === "25000" && !currentMaxPrice
                  ? "bg-[#16130F] text-[#F7F3EC] border-[#16130F]"
                  : "bg-white border-[#DDD5C5] text-[#16130F] hover:bg-[#EFE9DE]"
              }`}
            >
              25k+
            </button>
          </div>

          {/* Numeric Range Inputs */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#675F54]">
                Rs.
              </span>
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full pl-8 pr-2 py-2 border border-[#DDD5C5] bg-white font-mono text-xs text-[#16130F] focus:outline-none focus:border-[#16130F] rounded-none"
              />
            </div>
            <span className="text-[#675F54]">—</span>
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#675F54]">
                Rs.
              </span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full pl-8 pr-2 py-2 border border-[#DDD5C5] bg-white font-mono text-xs text-[#16130F] focus:outline-none focus:border-[#16130F] rounded-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={applyPriceFilter}
            className="w-full bg-[#EFE9DE] border border-[#DDD5C5] text-[#16130F] hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors py-2 font-sans text-[11px] uppercase tracking-wider font-semibold cursor-pointer"
          >
            Apply Range
          </button>
        </div>
      </Accordion>

      {/* 5. Availability Accordion */}
      <Accordion
        title="Availability"
        badge={currentInStock ? "1" : null}
        defaultOpen={true}
      >
        <div className="pt-2">
          <label className="flex items-center gap-2.5 cursor-pointer group select-none">
            <input
              type="checkbox"
              checked={currentInStock}
              onChange={toggleInStock}
              className="w-4 h-4 rounded-none border border-[#DDD5C5] text-[#16130F] focus:ring-0 accent-[#16130F] cursor-pointer"
            />
            <span className="font-sans text-xs text-[#4F4A42] group-hover:text-[#16130F] transition-colors">
              Archived In Stock Only
            </span>
          </label>
        </div>
      </Accordion>
    </div>
  );

  return (
    <div className="w-full bg-[#F7F3EC] min-h-screen">
      <Container className="py-8 sm:py-12">
        {/* Top Breadcrumb & Toolbar Header (Spec PL-1) */}
        <div className="mb-6 sm:mb-8 pb-4 border-b border-[#DDD5C5]">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Collections", href: "/collections" },
              { label: displayTitle, href: `${basePath}` },
            ]}
            className="mb-4"
          />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold block mb-1">
                {currentCategory !== "all" ? "Curated Department" : subtitle}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#16130F] font-normal tracking-tight">
                {displayTitle}
              </h1>
            </div>

            <div className="flex items-center gap-4 self-start md:self-end">
              <span className="font-mono text-xs text-[#16130F] bg-white border border-[#DDD5C5] px-3 py-1.5 shadow-2xs tabular-nums">
                {products.length} Lots Displayed
              </span>

              {/* Mobile Filter Trigger Button */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                aria-label="Open filter drawer"
                aria-expanded={isMobileFilterOpen}
                className="md:hidden flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#16130F] font-semibold border border-[#DDD5C5] bg-[#EFE9DE] px-3.5 py-1.5 hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                </svg>
                <span>Filter</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar (Spec PL-3) */}
        {hasActiveFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2 pb-4 border-b border-[#DDD5C5]/60 animate-in fade-in duration-200">
            <span className="text-xs font-mono uppercase text-[#675F54] mr-1">
              Active Filters:
            </span>

            {/* Department Chip */}
            {!hideCategoryFilter && currentCategory !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#DDD5C5] text-xs font-sans text-[#16130F]">
                <span>Dept: {activeCategoryObj?.name || currentCategory}</span>
                <button
                  type="button"
                  onClick={() => removeFilter("category")}
                  aria-label="Remove department filter"
                  className="hover:text-[#A8231B] cursor-pointer"
                >
                  ✕
                </button>
              </span>
            )}

            {/* Guild / Brand Chip */}
            {currentBrand !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#DDD5C5] text-xs font-sans text-[#16130F]">
                <span>Guild: {currentBrand}</span>
                <button
                  type="button"
                  onClick={() => removeFilter("brand")}
                  aria-label="Remove guild filter"
                  className="hover:text-[#A8231B] cursor-pointer"
                >
                  ✕
                </button>
              </span>
            )}

            {/* Price Chip */}
            {(currentMinPrice || currentMaxPrice) && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#DDD5C5] text-xs font-sans text-[#16130F] tabular-nums">
                <span>
                  Rs. {currentMinPrice || "0"} – {currentMaxPrice ? `Rs. ${currentMaxPrice}` : "Any"}
                </span>
                <button
                  type="button"
                  onClick={() => removeFilter("price")}
                  aria-label="Remove price filter"
                  className="hover:text-[#A8231B] cursor-pointer"
                >
                  ✕
                </button>
              </span>
            )}

            {/* In Stock Chip */}
            {currentInStock && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#DDD5C5] text-xs font-sans text-[#16130F]">
                <span>In Stock Only</span>
                <button
                  type="button"
                  onClick={() => removeFilter("inStock")}
                  aria-label="Remove in stock filter"
                  className="hover:text-[#A8231B] cursor-pointer"
                >
                  ✕
                </button>
              </span>
            )}

            {/* Clear All Button */}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-sans uppercase tracking-wider text-[#7F5F33] hover:text-[#16130F] underline underline-offset-4 ml-2 cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Main Layout: Sticky Sidebar (Left) + Product Grid (Right) */}
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          
          {/* Desktop Sidebar (Spec PL-4 & PL-5: Dedicated, Strictly Bounded Width & Height) */}
          <aside className="hidden md:block w-64 lg:w-72 flex-shrink-0 sticky top-20 max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar pr-4 pb-8">
            {renderFilterAccordions()}
          </aside>

          {/* Right Column: Product Grid */}
          <div className="flex-1 min-w-0 w-full relative min-h-[50vh]">
            
            {/* Loading Transition Overlay */}
            <div
              className={`absolute inset-0 bg-[#F7F3EC]/70 backdrop-blur-xs z-40 transition-all duration-300 flex items-start justify-center pt-32 ${
                isPending ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
              }`}
            >
              <div className="w-8 h-8 border-2 border-[#DDD5C5] border-t-[#16130F] rounded-full animate-spin" />
            </div>

            {/* Zero Results State */}
            {products.length === 0 ? (
              <div className="w-full h-full min-h-[40vh] flex flex-col items-center justify-center text-center px-4 border border-[#DDD5C5] bg-[#EFE9DE]/50 py-16">
                <div className="w-14 h-14 border border-[#DDD5C5] bg-white flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-[#7F5F33]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                </div>
                <h3 className="font-serif text-2xl text-[#16130F] mb-2 font-normal">
                  No lots catalogued under these specifications
                </h3>
                <p className="font-sans text-xs text-[#4F4A42] max-w-md mb-6">
                  No inventory matches the active filter criteria. Adjust your price range, artisan guild, or department filters.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="border-b border-[#16130F] pb-1 font-sans text-xs uppercase tracking-widest text-[#16130F] hover:text-[#7F5F33] hover:border-[#7F5F33] transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              /* 3-Column CatalogueCard Grid (Spec PL-10) */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
                {products.map((product, idx) => (
                  <CatalogueCard
                    key={product.id}
                    product={product}
                    lotNumber={(currentPage - 1) * 12 + idx + 1}
                    priority={idx < 3}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-16 flex justify-center items-center space-x-2 border-t border-[#DDD5C5] pt-8">
                <button
                  type="button"
                  onClick={() => updateFilters("page", (currentPage - 1).toString())}
                  disabled={currentPage <= 1}
                  aria-label="Previous page"
                  className="w-10 h-10 flex items-center justify-center bg-white border border-[#DDD5C5] text-[#16130F] hover:bg-[#EFE9DE] disabled:opacity-40 disabled:hover:bg-white transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>

                {Array.from({ length: totalPages }).map((_, i) => {
                  const page = i + 1;
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => updateFilters("page", page.toString())}
                        className={`w-10 h-10 flex items-center justify-center font-mono text-xs tabular-nums transition-colors ${
                          currentPage === page
                            ? "bg-[#16130F] text-[#F7F3EC] font-semibold"
                            : "bg-white text-[#16130F] border border-[#DDD5C5] hover:bg-[#EFE9DE]"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  }
                  if (page === currentPage - 2 || page === currentPage + 2) {
                    return (
                      <span key={page} className="w-6 text-center font-mono text-xs text-[#675F54]">
                        ...
                      </span>
                    );
                  }
                  return null;
                })}

                <button
                  type="button"
                  onClick={() => updateFilters("page", (currentPage + 1).toString())}
                  disabled={currentPage >= totalPages}
                  aria-label="Next page"
                  className="w-10 h-10 flex items-center justify-center bg-white border border-[#DDD5C5] text-[#16130F] hover:bg-[#EFE9DE] disabled:opacity-40 disabled:hover:bg-white transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </div>
            )}

            {/* Curatorial Assurance Strip */}
            <div className="mt-12">
              <AshleysPromise />
            </div>

          </div>

        </div>

        {/* Mobile Slide-Out Filter Drawer (Spec PL-9) */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Filters">
            {/* Scrim Backdrop */}
            <div
              className="fixed inset-0 bg-[#16130F]/60 backdrop-blur-xs transition-opacity"
              onClick={() => setIsMobileFilterOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-out Panel */}
            <div className="fixed inset-y-0 left-0 w-[85vw] max-w-[340px] bg-[#F7F3EC] shadow-2xl p-6 flex flex-col h-full overflow-y-auto custom-scrollbar z-10 animate-in slide-in-from-left duration-200">
              {/* Header */}
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#DDD5C5]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#7F5F33] font-semibold">
                    Filter Catalogue
                  </span>
                  <span className="text-[11px] font-mono text-[#675F54] bg-[#EFE9DE] px-2 py-0.5">
                    {products.length} Lots
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Close filter drawer"
                  className="w-9 h-9 flex items-center justify-center border border-[#DDD5C5] text-[#16130F] hover:bg-white cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Accordions in Mobile Drawer */}
              <div className="flex-1 pb-6">
                {renderFilterAccordions()}
              </div>

              {/* Mobile Sticky Apply Button */}
              <div className="pt-4 border-t border-[#DDD5C5] bg-[#F7F3EC] sticky bottom-0">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full bg-[#16130F] text-[#F7F3EC] py-3.5 font-sans text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 hover:bg-[#7F5F33] transition-colors cursor-pointer"
                >
                  <span>View Selected Lots</span>
                  <span className="font-mono">({products.length})</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </Container>
    </div>
  );
}
