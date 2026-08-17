"use client";
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SearchPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const router = useRouter();

  // Focus input when opened and fetch trending
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 100);
      document.body.style.overflow = 'hidden';
      // Fetch trending on open
      fetch('/api/search')
        .then(res => res.json())
        .then(data => setTrending(data.trending || []))
        .catch(console.error);
    } else {
      document.body.style.overflow = '';
      setQuery('');
      setResults(null);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Global Keyboard Shortcuts (Cmd+K / Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          document.dispatchEvent(new CustomEvent('open-search'));
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced API Search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch (error) {
        console.error("Search fetch error:", error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex justify-center sm:items-start sm:pt-[15vh] sm:px-4">
      {/* Blurred Backdrop (desktop only, mobile is full screen) */}
      <div 
        className="absolute inset-0 bg-white sm:bg-black/40 sm:backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Palette Container */}
      <div className="relative w-full h-full sm:h-auto sm:max-h-[80vh] sm:max-w-2xl bg-white sm:shadow-2xl sm:rounded-lg flex flex-col overflow-hidden animate-in fade-in sm:zoom-in-95 duration-200 slide-in-from-bottom-4 sm:slide-in-from-bottom-0">
        
        {/* Search Input Area */}
        <div className="flex items-center px-4 border-b border-[#EAE5DF] shrink-0">
          <svg className="w-5 h-5 text-[#8A8784] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent px-4 py-5 text-base sm:text-xl font-sans text-[#1A1A1A] placeholder-[#A39B8E] focus:outline-none"
            placeholder="Search products, collections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {loading && (
            <div className="w-4 h-4 rounded-full border-2 border-[#EAE5DF] border-t-[#1A1A1A] animate-spin shrink-0"></div>
          )}
          <button onClick={onClose} className="text-[#8A8784] hover:text-[#1A1A1A] text-[10px] sm:text-xs font-sans uppercase tracking-widest ml-4 shrink-0 transition-colors sm:bg-[#F4F0E8] sm:px-2 py-1 rounded-sm">
            Cancel
          </button>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto bg-[#FDFBF7] sm:max-h-[60vh]">
          
          {/* Empty State / Suggestions */}
          {!query && (
            <div className="px-6 py-10">
              <h3 className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#8A8784] mb-4">Trending Searches</h3>
              <div className="flex flex-wrap gap-2">
                {trending.length > 0 ? trending.map(term => (
                  <button 
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-4 py-2 border border-[#EAE5DF] rounded-full text-xs font-sans text-[#1A1A1A] hover:border-[#1A1A1A] transition-colors bg-white"
                  >
                    {term}
                  </button>
                )) : (
                  <span className="text-xs text-[#A39B8E]">Loading trending...</span>
                )}
              </div>
            </div>
          )}

          {/* Actual Results */}
          {results && (
            <div className="p-4">
              
              {/* Categories */}
              {results.categories?.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#8A8784] mb-3 px-2">Collections</h3>
                  <div className="flex flex-col">
                    {results.categories.map(cat => (
                      <Link 
                        key={cat.id} 
                        href={`/all-products?category=${cat.slug}`}
                        onClick={onClose}
                        className="flex items-center px-4 py-3 rounded-md hover:bg-[#F4F0E8] transition-colors group"
                      >
                        <svg className="w-4 h-4 text-[#8A8784] mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                        <span className="font-sans text-sm text-[#1A1A1A] font-medium">{cat.name}</span>
                        <svg className="w-4 h-4 ml-auto text-[#EAE5DF] group-hover:text-[#1A1A1A] group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7"></path></svg>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {results.products?.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#8A8784] mb-3 px-2">Products</h3>
                  <div className="flex flex-col gap-1">
                    {results.products.map(prod => (
                      <Link 
                        key={prod.id} 
                        href={`/product/${prod.slug}`}
                        onClick={onClose}
                        className="flex items-center px-2 py-2 rounded-md hover:bg-[#F4F0E8] transition-colors group"
                      >
                        <div className="w-12 h-16 bg-[#E6DCCF] rounded-sm overflow-hidden shrink-0 relative mr-4 border border-[#EAE5DF]">
                          {prod.imageUrl ? (
                            <img src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover mix-blend-multiply" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[8px] text-[#A39B8E] uppercase">Image</div>
                          )}
                        </div>
                        <div className="flex flex-col justify-center flex-1">
                          <span className="font-sans text-sm text-[#1A1A1A] font-medium group-hover:text-[#666666] transition-colors">{prod.name}</span>
                          <span className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] mt-0.5">{prod.category?.name}</span>
                        </div>
                        <div className="text-right font-serif text-sm text-[#1A1A1A] ml-4">
                          Rs. {prod.price.toLocaleString()}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {results.products?.length === 0 && results.categories?.length === 0 && (
                <div className="py-12 text-center flex flex-col items-center">
                  <svg className="w-8 h-8 text-[#EAE5DF] mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <p className="font-sans text-sm text-[#666666]">No results found for "{query}"</p>
                  <p className="font-sans text-xs text-[#8A8784] mt-1">Check the spelling or try a more general term.</p>
                </div>
              )}

            </div>
          )}

          {/* Footer */}
          <div className="bg-white border-t border-[#EAE5DF] px-6 py-3 flex items-center justify-between font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">
            <span>Navigate with arrows</span>
            <span className="flex items-center gap-1">Press <span className="bg-[#F4F0E8] px-1.5 py-0.5 rounded-sm">Enter</span> to select</span>
          </div>
        </div>
      </div>
    </div>
  );
}
