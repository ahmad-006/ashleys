"use client";
import { useState, useEffect, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import WishlistToggleButton from './WishlistToggleButton';
import { useQuickView } from '@/context/QuickViewContext';
import { useCartStore } from '@/store/useCartStore';
import AshleysPromise from '@/components/brand/AshleysPromise';

export default function ShopGrid({ 
  products, 
  categories, 
  brands, 
  totalPages, 
  currentPage,
  basePath = '/all-products',
  title = 'Shop All',
  subtitle = 'The Master Catalog',
  hideCategoryFilter = false
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { openQuickView } = useQuickView();
  const addItem = useCartStore((state) => state.addItem);
  const [isPending, startTransition] = useTransition();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  
  // Custom dropdown states
  const [isSortOpen, setIsSortOpen] = useState(false);

  const currentCategory = searchParams.get('category') || 'all';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentBrand = searchParams.get('brand') || 'all';
  const currentMinPrice = searchParams.get('min') || '';
  const currentMaxPrice = searchParams.get('max') || '';
  const currentInStock = searchParams.get('inStock') === 'true';

  // Local state for price inputs before applying
  const [minPrice, setMinPrice] = useState(currentMinPrice);
  const [maxPrice, setMaxPrice] = useState(currentMaxPrice);

  const updateFilters = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // reset page on filter change
    if (key !== 'page') params.delete('page');
    
    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
    
    if (key === 'category' || key === 'brand') {
      setIsMobileFilterOpen(false);
    }
  };

  const applyPriceFilter = () => {
    const params = new URLSearchParams(searchParams);
    if (minPrice) params.set('min', minPrice);
    else params.delete('min');
    
    if (maxPrice) params.set('max', maxPrice);
    else params.delete('max');
    
    params.delete('page');
    
    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };
  
  const toggleInStock = () => {
    const params = new URLSearchParams(searchParams);
    if (!currentInStock) {
      params.set('inStock', 'true');
    } else {
      params.delete('inStock');
    }
    params.delete('page');
    
    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  // Lock body scroll when mobile filter is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileFilterOpen]);

  const sortOptions = [
    { value: 'newest', label: 'Newest Arrivals' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'name-asc', label: 'Name: A to Z' }
  ];
  
  const currentSortLabel = sortOptions.find(o => o.value === currentSort)?.label || 'Sort By';

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col md:flex-row gap-8 lg:gap-16 items-start">
      
      {/* Mobile Filter Toggle & Sort Header */}
      <div className="md:hidden flex items-center justify-between border-b border-[#EAE5DF] pb-4 mb-4">
        <button 
          onClick={() => setIsMobileFilterOpen(true)}
          className="flex items-center gap-2 font-sans text-xs uppercase tracking-widest text-[#1A1A1A]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"></path></svg>
          Filter & Sort
        </button>
        <span className="font-sans text-[10px] text-[#666666]">{products.length} Products</span>
      </div>

      {/* Desktop Sidebar / Mobile Drawer Overlay */}
      <aside className={`fixed inset-0 z-50 md:sticky md:top-0 md:h-[100vh] md:w-64 flex-shrink-0 transition-opacity duration-300 ${isMobileFilterOpen ? 'opacity-100' : 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'}`}>
        
        {/* Mobile Backdrop */}
        <div className="absolute inset-0 bg-black/40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileFilterOpen(false)}></div>
        
        {/* Filter Content */}
        <div className={`absolute inset-y-0 left-0 md:static w-[85%] md:w-full max-w-[320px] md:max-w-none bg-[#FDFBF7] md:bg-transparent shadow-xl md:shadow-none p-6 md:p-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:translate-x-0 ${isMobileFilterOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col h-full md:h-[100vh] overflow-y-auto custom-scrollbar md:pr-4 md:pt-10 pb-8`}>
          
          <div className="flex justify-between items-center md:hidden mb-8">
            <h2 className="font-serif text-2xl text-[#1A1A1A]">Filters</h2>
            <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 -mr-2 text-[#1A1A1A] hover:text-[#8A8784] transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>

          <div className="space-y-10 pb-20 md:pb-8">
            
            {/* Custom Sort Dropdown */}
            <div>
              <h3 className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#8A8784] mb-4 border-b border-[#EAE5DF] pb-3">Sort By</h3>
              <div className="relative">
                <button 
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="w-full flex items-center justify-between border border-[#EAE5DF] bg-white px-4 py-3 font-sans text-sm text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors rounded-sm shadow-sm"
                >
                  <span>{currentSortLabel}</span>
                  <svg className={`w-4 h-4 transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                </button>
                {isSortOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#EAE5DF] shadow-lg z-50 rounded-sm overflow-hidden">
                    {sortOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          updateFilters('sort', option.value);
                          setIsSortOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 font-sans text-sm transition-colors ${currentSort === option.value ? 'bg-[#F4F0E8] text-[#1A1A1A] font-medium' : 'text-[#666666] hover:bg-[#FDFBF7] hover:text-[#1A1A1A]'}`}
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
                <h3 className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#8A8784] mb-4 border-b border-[#EAE5DF] pb-3">Category</h3>
                <div className="flex flex-col space-y-3">
                  <button 
                    onClick={() => updateFilters('category', 'all')}
                    className={`text-left font-sans text-sm transition-colors group flex items-center justify-between ${currentCategory === 'all' ? 'text-[#1A1A1A] font-medium' : 'text-[#666666] hover:text-[#1A1A1A]'}`}
                  >
                    <span>All Categories</span>
                    {currentCategory === 'all' && <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]"></span>}
                  </button>
                  {categories.map(cat => (
                    <button 
                      key={cat.id}
                      onClick={() => updateFilters('category', cat.slug)}
                      className={`text-left font-sans text-sm transition-colors group flex items-center justify-between ${currentCategory === cat.slug ? 'text-[#1A1A1A] font-medium' : 'text-[#666666] hover:text-[#1A1A1A]'}`}
                    >
                      <span>{cat.name}</span>
                      {currentCategory === cat.slug && <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]"></span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* Brands Filter */}
            {brands.length > 0 && (
              <div>
                <h3 className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#8A8784] mb-4 border-b border-[#EAE5DF] pb-3">Brand</h3>
                <div className="flex flex-col space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  <button 
                    onClick={() => updateFilters('brand', 'all')}
                    className={`text-left font-sans text-sm transition-colors group flex items-center justify-between ${currentBrand === 'all' ? 'text-[#1A1A1A] font-medium' : 'text-[#666666] hover:text-[#1A1A1A]'}`}
                  >
                    <span>All Brands</span>
                    {currentBrand === 'all' && <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]"></span>}
                  </button>
                  {brands.map(b => (
                    <button 
                      key={b}
                      onClick={() => updateFilters('brand', b)}
                      className={`text-left font-sans text-sm transition-colors group flex items-center justify-between ${currentBrand === b ? 'text-[#1A1A1A] font-medium' : 'text-[#666666] hover:text-[#1A1A1A]'}`}
                    >
                      <span>{b}</span>
                      {currentBrand === b && <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]"></span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price Filter */}
            <div>
              <h3 className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#8A8784] mb-4 border-b border-[#EAE5DF] pb-3">Price Range</h3>
              <div className="flex items-center gap-2 mb-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-sans text-xs text-[#8A8784]">Rs.</span>
                  <input 
                    type="number" 
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-[#EAE5DF] bg-white font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] rounded-sm transition-colors"
                  />
                </div>
                <span className="text-[#8A8784]">-</span>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-sans text-xs text-[#8A8784]">Rs.</span>
                  <input 
                    type="number" 
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-[#EAE5DF] bg-white font-sans text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A] rounded-sm transition-colors"
                  />
                </div>
              </div>
              <button 
                onClick={applyPriceFilter}
                className="w-full bg-transparent border border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors py-2 font-sans text-[10px] uppercase tracking-widest rounded-sm"
              >
                Apply Range
              </button>
            </div>

            {/* Availability */}
            <div>
              <h3 className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#8A8784] mb-4 border-b border-[#EAE5DF] pb-3">Availability</h3>
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input 
                    type="checkbox" 
                    checked={currentInStock}
                    onChange={toggleInStock}
                    className="peer sr-only"
                  />
                  <div className="w-5 h-5 border border-[#EAE5DF] rounded-sm bg-white peer-checked:bg-[#1A1A1A] peer-checked:border-[#1A1A1A] transition-colors group-hover:border-[#1A1A1A]"></div>
                  <svg className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <span className="font-sans text-sm text-[#666666] group-hover:text-[#1A1A1A] transition-colors">In Stock Only</span>
              </label>
            </div>
            
            {/* Mobile apply button */}
            <div className="mt-auto md:hidden pt-8 pb-4">
              <button onClick={() => setIsMobileFilterOpen(false)} className="w-full bg-[#1A1A1A] text-white py-4 font-sans text-[10px] uppercase tracking-widest rounded-sm hover:bg-black transition-colors">
                Show Results
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Grid */}
      <div className="flex-1 w-full relative min-h-[50vh] md:pt-10 pb-20 mt-6 md:mt-0">
        
        {/* Page Header (Moved here for layout alignment) */}
        <div className="hidden md:flex flex-col items-start mb-10 pb-4 border-b border-[#EAE5DF]">
          <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#666666] mb-3">
            {currentCategory !== 'all' ? 'Curated Collection' : subtitle}
          </span>
          <h1 className="font-serif text-5xl text-[#1A1A1A] italic">
            {currentCategory !== 'all' 
              ? (categories.find(c => c.slug === currentCategory)?.name || title)
              : title}
          </h1>
        </div>

        {/* Loading Overlay */}
        <div className={`absolute inset-0 bg-[#FDFBF7]/60 backdrop-blur-[2px] z-40 transition-all duration-300 flex items-start justify-center pt-32 ${isPending ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
          <div className="w-10 h-10 border-[3px] border-[#EAE5DF] border-t-[#1A1A1A] rounded-full animate-spin"></div>
        </div>

        {products.length === 0 ? (
           <div className="w-full h-full min-h-[50vh] flex flex-col items-center justify-center text-center px-4 border border-[#EAE5DF] bg-[#F4F0E8]/30">
             <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-[#A39B8E]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path></svg>
             </div>
             <p className="font-serif text-3xl text-[#1A1A1A] mb-3">No curations found</p>
             <p className="font-sans text-sm text-[#666666] max-w-md">We couldn't find any products matching your current filters. Try adjusting your selections.</p>
             <button onClick={() => {
                 router.push(basePath);
             }} className="mt-8 border-b border-[#1A1A1A] pb-1 font-sans text-xs uppercase tracking-widest text-[#1A1A1A] hover:text-[#8A8784] hover:border-[#8A8784] transition-colors">
               Clear All Filters
             </button>
           </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-8">
            {products.map(product => (
              <div key={product.id} className="group/product cursor-pointer flex flex-col" onClick={() => router.push(`/product/${product.slug}`)}>
                
                {/* Image Section */}
                <div className="aspect-[4/5] bg-[#F4F0E8] relative overflow-hidden group-hover/product:opacity-95 transition-opacity mb-5">
                  {product.imageUrl ? (
                    <>
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className={`w-full h-full object-cover mix-blend-multiply transition-all duration-700 group-hover/product:scale-105 ${product.variants && product.variants.some(v => v.imageUrl) ? 'group-hover/product:opacity-0' : ''}`} 
                      />
                      {product.variants && product.variants.some(v => v.imageUrl) && (
                        <img 
                          src={product.variants.find(v => v.imageUrl).imageUrl} 
                          alt={`${product.name} Alternate`} 
                          className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-0 transition-transform duration-700 group-hover/product:opacity-100 group-hover/product:scale-105 z-10" 
                        />
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-black/5"></div>
                  )}
                  
                  {/* Stock Badge */}
                  {product.inventoryCount <= 0 ? (
                    <div className="absolute top-4 left-4 bg-black/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-white border border-black rounded-sm z-20 shadow-sm">
                      Out of Stock
                    </div>
                  ) : product.inventoryCount < 10 ? (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-[#CC0000] border border-[#FFE5E5] rounded-sm z-20 shadow-sm">
                      Only {product.inventoryCount} in stock
                    </div>
                  ) : product.inventoryCount < 15 ? (
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 font-sans text-[9px] uppercase tracking-widest text-[#1A1A1A] border border-[#EAE5DF] rounded-sm z-20 shadow-sm">
                      Limited Stock
                    </div>
                  ) : null}

                  {/* Hover Icons (Bottom Center) */}
                  <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 opacity-100 lg:opacity-0 group-hover/product:opacity-100 transition-all duration-300 transform lg:translate-y-4 group-hover/product:translate-y-0 z-30">
                    <div onClick={(e) => e.stopPropagation()}>
                      <WishlistToggleButton 
                        productId={product.id} 
                        initialIsWishlisted={product.isWishlisted}
                        buttonClassName="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-white hover:scale-105 transition-all shadow-sm group"
                        iconClassName="w-4 h-4" 
                      />
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openQuickView(product);
                      }}
                      className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-white hover:scale-105 transition-all shadow-sm"
                      title="Quick View"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                {/* Text Section */}
                <div className="flex flex-col flex-1 px-1 lg:px-0">
                  {/* Reviews */}
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <svg className="w-3 h-3 text-[#1A1A1A] fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                    <span className="font-sans text-[9px] uppercase tracking-widest text-[#666666]">
                      {product.totalReviews > 0 ? `${product.averageRating} (${product.totalReviews})` : 'No reviews'}
                    </span>
                  </div>
                  
                  <h4 className="font-serif text-xl md:text-2xl text-[#1A1A1A] mb-2 leading-tight group-hover/product:text-[#8A8784] transition-colors line-clamp-1">{product.name}</h4>
                  <p className="font-sans text-xs text-[#666666] mb-5 line-clamp-2 leading-relaxed flex-1">{product.description}</p>
                  
                  <div className="mt-auto flex flex-col gap-3 border-t border-[#EAE5DF] pt-4">
                    <div className="flex items-center justify-center md:justify-start gap-3">
                      <span className="font-sans font-medium text-sm text-[#1A1A1A] tracking-[0.1em]">Rs. {Number(product.price).toLocaleString()}</span>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <span className="font-sans text-xs text-[#CC0000] line-through tracking-[0.1em]">
                          Rs. {Number(product.compareAtPrice).toLocaleString()}
                        </span>
                      )}
                    </div>
                    {(!product.variants || product.variants.length === 0) ? (
                      <button 
                        onClick={(e) => {
                          e.preventDefault(); e.stopPropagation();
                          addItem({ product, quantity: 1 });
                        }}
                        disabled={product.inventoryCount <= 0}
                        className="w-full border border-[#1A1A1A] text-[#1A1A1A] py-2 font-sans text-[10px] uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#1A1A1A]"
                      >
                        {product.inventoryCount <= 0 ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                    ) : (
                      <button 
                        onClick={(e) => {
                          e.preventDefault(); e.stopPropagation();
                          openQuickView(product);
                        }}
                        className="w-full border border-[#1A1A1A] text-[#1A1A1A] py-2 font-sans text-[10px] uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white transition-colors"
                      >
                        Select Options
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-20 flex justify-center items-center space-x-2 border-t border-[#EAE5DF] pt-10">
            <button
              onClick={() => updateFilters('page', (currentPage - 1).toString())}
              disabled={currentPage <= 1}
              className="w-10 h-10 flex items-center justify-center font-sans text-xs transition-all bg-transparent text-[#1A1A1A] border border-[#EAE5DF] hover:border-[#1A1A1A] hover:bg-[#F4F0E8] disabled:opacity-40 disabled:hover:border-[#EAE5DF] disabled:hover:bg-transparent"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.75 19.5L8.25 12l7.5-7.5"></path></svg>
            </button>
            
            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1;
              // Show limited pages (first, last, current, adjacent)
              if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                return (
                  <button
                    key={page}
                    onClick={() => updateFilters('page', page.toString())}
                    className={`w-10 h-10 flex items-center justify-center font-sans text-xs transition-all ${currentPage === page ? 'bg-[#1A1A1A] text-white border border-[#1A1A1A]' : 'bg-transparent text-[#1A1A1A] border border-[#EAE5DF] hover:border-[#1A1A1A] hover:bg-[#F4F0E8]'}`}
                  >
                    {page}
                  </button>
                );
              }
              if (page === currentPage - 2 || page === currentPage + 2) {
                return <span key={page} className="w-4 text-center text-[#A39B8E]">...</span>;
              }
              return null;
            })}

            <button
              onClick={() => updateFilters('page', (currentPage + 1).toString())}
              disabled={currentPage >= totalPages}
              className="w-10 h-10 flex items-center justify-center font-sans text-xs transition-all bg-transparent text-[#1A1A1A] border border-[#EAE5DF] hover:border-[#1A1A1A] hover:bg-[#F4F0E8] disabled:opacity-40 disabled:hover:border-[#EAE5DF] disabled:hover:bg-transparent"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path></svg>
            </button>
          </div>
        )}

        {/* Brand Promise at the bottom of the grid */}
        <div className="mt-10">
          <AshleysPromise />
        </div>
      </div>
    </div>
  );
}
