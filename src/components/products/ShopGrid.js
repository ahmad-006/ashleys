"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CatalogueCard from "@/components/products/CatalogueCard";
import AshleysPromise from "@/components/brand/AshleysPromise";

export default function ShopGrid({
  products = [],
  categories = [],
  brands = [],
  totalPages = 1,
  currentPage = 1,
  basePath = "/all-products",
  title = "Shop All",
  subtitle = "The Master Catalog",
  hideCategoryFilter = false,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const currentCategory = searchParams.get("category") || "all";
  const currentSort = searchParams.get("sort") || "newest";
  const currentBrand = searchParams.get("brand") || "all";
  const currentMinPrice = searchParams.get("min") || "";
  const currentMaxPrice = searchParams.get("max") || "";
  const currentInStock = searchParams.get("inStock") === "true";

  // Local state for price inputs
  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);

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

  // Lock body scroll when mobile filter is open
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

  const currentSortLabel =
    sortOptions.find((o) => o.value === currentSort)?.label || "Sort By";

  const activeCategoryObj = categories.find((c) => c.slug === currentCategory);
  const displayTitle = activeCategoryObj ? activeCategoryObj.name : title;

  return (
    <div className="w-full bg-[#F7F3EC] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 py-8 sm:py-12 flex flex-col md:flex-row gap-8 lg:gap-14 items-start">
        
        {/* Mobile Filter Toggle & Sort Header */}
        <div className="md:hidden w-full flex items-center justify-between border-b border-[#DDD5C5] pb-4">
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#16130F] font-semibold border border-[#DDD5C5] bg-[#EFE9DE] px-3.5 py-2.5"
          >
            <svg className="w-4 h-4 text-[#7F5F33]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
            </svg>
            Filter & Sort
          </button>
          <span className="font-mono text-xs text-[#675F54] tabular-nums">
            {products.length} Lots Displayed
          </span>
        </div>

        {/* Desktop Sidebar / Mobile Drawer Overlay */}
        <aside
          className={`fixed inset-0 z-50 md:sticky md:top-24 md:h-auto md:w-64 lg:w-72 flex-shrink-0 transition-opacity duration-300 ${
            isMobileFilterOpen
              ? "opacity-100"
              : "opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto"
          }`}
        >
          {/* Mobile Backdrop */}
          <div
            className="absolute inset-0 bg-[#16130F]/60 backdrop-blur-xs md:hidden"
            onClick={() => setIsMobileFilterOpen(false)}
          />

          {/* Filter Content */}
          <div
            className={`absolute inset-y-0 left-0 md:static w-[85%] md:w-full max-w-[320px] md:max-w-none bg-[#F7F3EC] md:bg-transparent shadow-2xl md:shadow-none p-6 md:p-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:translate-x-0 ${
              isMobileFilterOpen ? "translate-x-0" : "-translate-x-full"
            } flex flex-col h-full md:h-auto overflow-y-auto custom-scrollbar md:pr-4 pb-8`}
          >
            <div className="flex justify-between items-center md:hidden mb-6 pb-4 border-b border-[#DDD5C5]">
              <span className="font-mono text-xs uppercase tracking-widest text-[#7F5F33] font-semibold">
                Catalogue Filter
              </span>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-8 h-8 flex items-center justify-center border border-[#DDD5C5] text-[#16130F]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-8 pb-12 md:pb-6">
              {/* Sort Dropdown */}
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F5F33] font-semibold mb-3 border-b border-[#DDD5C5] pb-2">
                  Order By
                </h3>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="w-full flex items-center justify-between border border-[#DDD5C5] bg-white px-3.5 py-2.5 font-sans text-xs text-[#16130F] hover:border-[#16130F] transition-colors"
                  >
                    <span>{currentSortLabel}</span>
                    <svg
                      className={`w-3.5 h-3.5 text-[#675F54] transition-transform duration-200 ${
                        isSortOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                  {isSortOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#DDD5C5] shadow-lg z-50 overflow-hidden">
                      {sortOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            updateFilters("sort", option.value);
                            setIsSortOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 font-sans text-xs transition-colors ${
                            currentSort === option.value
                              ? "bg-[#EFE9DE] text-[#16130F] font-semibold"
                              : "text-[#4F4A42] hover:bg-[#F7F3EC] hover:text-[#16130F]"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Category Filter */}
              {!hideCategoryFilter && (
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F5F33] font-semibold mb-3 border-b border-[#DDD5C5] pb-2">
                    Department
                  </h3>
                  <div className="flex flex-col space-y-2">
                    <button
                      type="button"
                      onClick={() => updateFilters("category", "all")}
                      className={`text-left font-sans text-xs transition-colors flex items-center justify-between py-1 ${
                        currentCategory === "all"
                          ? "text-[#16130F] font-semibold"
                          : "text-[#4F4A42] hover:text-[#16130F]"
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
                        className={`text-left font-sans text-xs transition-colors flex items-center justify-between py-1 ${
                          currentCategory === cat.slug
                            ? "text-[#16130F] font-semibold"
                            : "text-[#4F4A42] hover:text-[#16130F]"
                        }`}
                      >
                        <span>{cat.name}</span>
                        {currentCategory === cat.slug && (
                          <span className="w-1.5 h-1.5 bg-[#B08D4F]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Brands Filter */}
              {brands.length > 0 && (
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F5F33] font-semibold mb-3 border-b border-[#DDD5C5] pb-2">
                    Artisan Guild
                  </h3>
                  <div className="flex flex-col space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    <button
                      type="button"
                      onClick={() => updateFilters("brand", "all")}
                      className={`text-left font-sans text-xs transition-colors flex items-center justify-between py-1 ${
                        currentBrand === "all"
                          ? "text-[#16130F] font-semibold"
                          : "text-[#4F4A42] hover:text-[#16130F]"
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
                        className={`text-left font-sans text-xs transition-colors flex items-center justify-between py-1 ${
                          currentBrand === b
                            ? "text-[#16130F] font-semibold"
                            : "text-[#4F4A42] hover:text-[#16130F]"
                        }`}
                      >
                        <span>{b}</span>
                        {currentBrand === b && (
                          <span className="w-1.5 h-1.5 bg-[#B08D4F]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Range Filter */}
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F5F33] font-semibold mb-3 border-b border-[#DDD5C5] pb-2">
                  Valuation (PKR)
                </h3>
                <div className="flex items-center gap-2 mb-3">
                  <div className="relative flex-1">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#675F54]">
                      Rs.
                    </span>
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-2 border border-[#DDD5C5] bg-white font-mono text-xs text-[#16130F] focus:outline-none focus:border-[#16130F] rounded-[2px]"
                    />
                  </div>
                  <span className="text-[#675F54]">—</span>
                  <div className="relative flex-1">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#675F54]">
                      Rs.
                    </span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-2 border border-[#DDD5C5] bg-white font-mono text-xs text-[#16130F] focus:outline-none focus:border-[#16130F] rounded-[2px]"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={applyPriceFilter}
                  className="w-full bg-[#EFE9DE] border border-[#DDD5C5] text-[#16130F] hover:bg-[#16130F] hover:text-[#F7F3EC] transition-colors py-2 font-sans text-[11px] uppercase tracking-wider font-semibold"
                >
                  Apply Valuation Range
                </button>
              </div>

              {/* Availability Filter */}
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F5F33] font-semibold mb-3 border-b border-[#DDD5C5] pb-2">
                  Availability
                </h3>
                <label className="flex items-center gap-2.5 cursor-pointer group">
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

              {/* Mobile Close / Apply Button */}
              <div className="mt-auto md:hidden pt-6">
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full bg-[#16130F] text-[#F7F3EC] py-3.5 font-sans text-xs uppercase tracking-wider font-semibold"
                >
                  View Selected Lots ({products.length})
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Grid Column */}
        <div className="flex-1 w-full relative min-h-[50vh]">
          {/* Header */}
          <div className="hidden md:flex flex-col items-start mb-8 pb-4 border-b border-[#DDD5C5]">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#7F5F33] font-semibold mb-2">
              {currentCategory !== "all" ? "Curated Department" : subtitle}
            </span>
            <div className="w-full flex items-baseline justify-between">
              <h1 className="font-serif text-3xl sm:text-4xl text-[#16130F] font-normal tracking-tight">
                {displayTitle}
              </h1>
              <span className="font-mono text-xs text-[#675F54] tabular-nums">
                Page {currentPage} of {Math.max(1, totalPages)}
              </span>
            </div>
          </div>

          {/* Loading Overlay */}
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
                No inventory matches the active filter criteria. Adjust your price or department filters to reveal available lots.
              </p>
              <button
                onClick={() => router.push(basePath)}
                className="border-b border-[#16130F] pb-1 font-sans text-xs uppercase tracking-widest text-[#16130F] hover:text-[#7F5F33] hover:border-[#7F5F33] transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            /* 3-Column Grid of 4:5 Catalogue Cards */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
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

          {/* Curatorial Pledge */}
          <div className="mt-8">
            <AshleysPromise />
          </div>
        </div>
      </div>
    </div>
  );
}
