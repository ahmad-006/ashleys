"use client";

import Link from 'next/link';
import { useState } from 'react';

export default function Header({ categories = [], totalProductsCount = 0 }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollectionsExpanded, setIsCollectionsExpanded] = useState(false);
  const showCollections = totalProductsCount >= 12;

  return (
    <header className="w-full flex flex-col border-b border-[#EAE5DF] relative z-50 bg-[#FDFBF7]">
      {/* Announcement Bar */}
      <div className="bg-[#E6DCCF] text-[#3A3532] text-[10px] md:text-xs py-2.5 px-4 text-center font-sans tracking-[0.15em] uppercase">
        Complimentary Shipping on Orders Over Rs. 8,000
      </div>

      {/* Main Header Container */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-6 md:py-8 max-w-[1400px] mx-auto w-full relative">
        
        {/* Left: Mobile Menu Toggle */}
        <div className="lg:hidden flex-1">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-[#1A1A1A]">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"></path></svg>
          </button>
        </div>

        {/* Center: Logo */}
        <div className="flex-1 text-center lg:text-left flex justify-center lg:justify-start">
          <Link href="/" className="flex flex-col items-center lg:items-start group">
            <span className="font-serif text-3xl md:text-4xl lg:text-5xl text-[#1A1A1A] tracking-tight group-hover:opacity-80 transition-opacity">Ashley's</span>
            <span className="text-[8px] md:text-[9px] uppercase tracking-[0.3em] text-[#666666] mt-1.5 md:mt-2 font-sans font-light">Quality worth finding</span>
          </Link>
        </div>

        {/* Center/Desktop Navigation */}
        <nav className="hidden lg:flex flex-1 justify-center space-x-10 font-sans text-[11px] uppercase tracking-[0.2em] text-[#4A4A4A] static">
          <Link href="/" className="hover:text-[#8A8784] transition-colors relative py-2 group">
            <span>Home</span>
            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8A8784] group-hover:w-full transition-all duration-300"></div>
          </Link>
          {/* Mega Menu Trigger for The Brand */}
          <div className="group py-2 cursor-pointer relative">
            <div className="flex items-center gap-1 hover:text-[#8A8784] transition-colors">
              <Link href="/#brand" className="inline-block whitespace-nowrap">The Brand</Link>
              <svg className="w-3 h-3 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
            </div>
            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8A8784] group-hover:w-full transition-all duration-300"></div>
            
            {/* The Brand Mega Menu Panel */}
            <div className="absolute left-0 top-[100%] w-full bg-white border-t border-b border-[#EAE5DF] shadow-sm opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
              <div className="max-w-[1000px] mx-auto w-full flex py-12 px-12">
                
                {/* Left: Image */}
                <div className="w-1/3 relative flex-shrink-0 flex items-center justify-center pr-8">
                  <img src="/logo.png" alt="Ashley's Brand" className="w-full h-auto object-contain" />
                </div>

                {/* Right: Content */}
                <div className="w-2/3 pl-16 flex flex-col justify-center">
                  <h3 className="font-serif text-3xl text-[#1A1A1A] mb-6">Meet Ashley's</h3>
                  <p className="text-[#666666] font-sans font-light leading-[1.8] text-[13px] max-w-xl mb-8 lowercase">
                    Ashley's was born out of a desire to redefine modern retail by making premium quality truly accessible across all categories. Every product we curate is meticulously selected, focusing on high-performance, beautiful design, and unparalleled utility that rivals the world's most expensive lifestyle brands.
                  </p>
                  <Link href="/#brand" className="inline-block bg-[#8A8784] text-white px-8 py-4 uppercase font-sans text-[10px] tracking-[0.25em] hover:bg-[#73706D] transition-all duration-300 w-fit rounded-sm shadow-sm">
                    Read Our Full Story
                  </Link>
                </div>

              </div>
            </div>
          </div>
          
          {/* Mega Menu Trigger for Collections - Only show if >= 12 products and >= 4 collections */}
          {showCollections ? (
            <div className="group py-2 cursor-pointer relative">
              <div className="flex items-center gap-1 hover:text-[#8A8784] transition-colors">
                <Link href="/collections" className="inline-block whitespace-nowrap">Collections</Link>
                <svg className="w-3 h-3 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
              </div>
              <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8A8784] group-hover:w-full transition-all duration-300"></div>
              
              {/* Massive Full-Width Mega Menu Panel */}
              <div className="absolute left-0 top-[100%] w-full bg-white border-t border-b border-[#EAE5DF] shadow-sm opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                <div className="max-w-[1400px] mx-auto w-full flex py-10 px-12">
                  
                  {/* Left Sidebar: Categories */}
                  <div className="w-1/4 flex flex-col space-y-4 font-sans text-[13px] text-[#666666]">
                    <Link href="/collections" className="hover:text-black transition-colors font-medium text-[#1A1A1A]">Shop All</Link>
                    {categories.map((cat) => (
                      <Link key={cat.id} href={`/collections/${cat.slug}`} className="hover:text-black transition-colors">
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                  
                  {/* Right Area: Featured Products Grid */}
                  <div className="w-3/4 pl-12 grid grid-cols-4 gap-8">
                    {/* Promo Banner / Featured Category */}
                    <div className="group/product cursor-pointer relative">
                      <div className="aspect-[4/5] bg-[#E6DCCF] mb-4 relative overflow-hidden flex items-end justify-center p-6 text-center">
                         <h4 className="font-serif text-2xl text-[#3A3532] leading-tight z-10">Quality<br/>Worth Finding</h4>
                         <div className="absolute inset-0 bg-[#FDFBF7]/50 mix-blend-overlay"></div>
                      </div>
                    </div>
                    
                    {/* Product 1 */}
                    <div className="group/product cursor-pointer flex flex-col">
                      <div className="aspect-[4/5] bg-[#F4F0E8] mb-4 relative overflow-hidden group-hover/product:opacity-80 transition-opacity">
                         <div className="absolute inset-0 flex items-center justify-center text-[9px] text-[#A39B8E] uppercase tracking-widest px-2 text-center">Eye Lash Kit</div>
                      </div>
                      <h4 className="font-serif text-base text-[#1A1A1A]">Eye Lash Kit</h4>
                      <p className="font-sans text-xs text-[#666666] mt-1">Rs. 4,000</p>
                    </div>

                    {/* Product 2 */}
                    <div className="group/product cursor-pointer flex flex-col">
                      <div className="aspect-[4/5] bg-[#F4F1ED] mb-4 relative overflow-hidden group-hover/product:opacity-80 transition-opacity">
                         <div className="absolute inset-0 flex items-center justify-center text-[9px] text-[#A39B8E] uppercase tracking-widest px-2 text-center">Eye Liner</div>
                      </div>
                      <h4 className="font-serif text-base text-[#1A1A1A]">Precision Eye Liner</h4>
                      <p className="font-sans text-xs text-[#666666] mt-1">Rs. 2,000</p>
                    </div>

                    {/* Product 3 */}
                    <div className="group/product cursor-pointer flex flex-col">
                      <div className="aspect-[4/5] bg-[#F4F1ED] mb-4 relative overflow-hidden group-hover/product:opacity-80 transition-opacity">
                         <div className="absolute inset-0 flex items-center justify-center text-[9px] text-[#A39B8E] uppercase tracking-widest px-2 text-center">Loose Powder</div>
                      </div>
                      <h4 className="font-serif text-base text-[#1A1A1A]">Finishing Powder</h4>
                      <p className="font-sans text-xs text-[#666666] mt-1">Rs. 3,500</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Link href="/collections" className="hover:text-[#8A8784] transition-colors relative py-2 group whitespace-nowrap">
              <span>The Collection</span>
              <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8A8784] group-hover:w-full transition-all duration-300"></div>
            </Link>
          )}

          <Link href="/contact" className="hover:text-[#8A8784] transition-colors relative py-2 group">
            <span>Contact</span>
            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8A8784] group-hover:w-full transition-all duration-300"></div>
          </Link>
        </nav>

        {/* Right: Icons */}
        <div className="flex-1 flex justify-end space-x-5 md:space-x-8">
          {/* Search Icon */}
          <button className="text-[#1A1A1A] hover:text-gray-500 transition-colors">
            <svg className="w-5 h-5 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
          
          {/* Wishlist Icon */}
          <button className="text-[#1A1A1A] hover:text-gray-500 transition-colors hidden sm:block">
            <svg className="w-5 h-5 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
          </button>
          
          {/* Cart/Bag Icon */}
          <button className="text-[#1A1A1A] hover:text-gray-500 transition-colors relative">
            <svg className="w-5 h-5 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
            <span className="absolute -top-1.5 -right-2 bg-black text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-sans">0</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <div className={`lg:hidden fixed inset-0 z-[100] transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Backdrop */}
        <div className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsMobileMenuOpen(false)}></div>
        
        {/* Drawer Panel */}
        <div className="absolute top-0 left-0 w-[85%] max-w-sm h-[100dvh] bg-white shadow-2xl flex flex-col overflow-y-auto">
          
          {/* Drawer Header */}
          <div className="flex items-center justify-between p-6 border-b border-[#EAE5DF]">
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -ml-2 text-black hover:opacity-50">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <div className="flex flex-col items-center pr-8">
               <span className="font-serif text-2xl tracking-tight text-[#1A1A1A]">Ashley's</span>
               <span className="text-[7px] uppercase tracking-[0.3em] text-[#666666] mt-1 font-sans font-light">Quality worth finding</span>
            </div>
          </div>

          {/* Drawer Links */}
          <div className="flex flex-col py-8 px-8 gap-8 font-sans text-lg text-[#1A1A1A]">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#8A8784] transition-colors">Home</Link>
            <Link href="/#brand" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#8A8784] transition-colors flex items-center justify-between">
              About Ashley's ✨
            </Link>
            {showCollections ? (
              <div className="flex flex-col">
                <button 
                  onClick={() => setIsCollectionsExpanded(!isCollectionsExpanded)} 
                  className="hover:text-[#8A8784] transition-colors flex items-center justify-between w-full text-left"
                >
                  Shop By Collections
                  <svg className={`w-5 h-5 transition-transform duration-300 ${isCollectionsExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
                </button>
                <div className={`flex flex-col pl-4 gap-4 overflow-hidden transition-all duration-300 ${isCollectionsExpanded ? 'max-h-[400px] mt-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                  {categories.slice(0, 4).map((cat) => (
                    <Link key={cat.id} href={`/collections/${cat.slug}`} onClick={() => setIsMobileMenuOpen(false)} className="hover:text-black transition-colors font-sans text-base text-[#666666]">
                      {cat.name}
                    </Link>
                  ))}
                  <Link href="/collections" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#8A8784] transition-colors font-sans text-base font-medium text-[#1A1A1A] mt-2 border-t border-[#EAE5DF] pt-4">
                    View All Collections →
                  </Link>
                </div>
              </div>
            ) : (
              <Link href="/collections" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#8A8784] transition-colors">The Collection</Link>
            )}
            <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#8A8784] transition-colors">Contact Us</Link>
          </div>

          {/* Account Section at Bottom */}
          <div className="mt-auto p-8 border-t border-[#EAE5DF] bg-[#FDFBF7]">
            <h3 className="font-sans text-xl mb-6 text-[#1A1A1A]">My Account</h3>
            <div className="flex flex-col gap-3 mb-8">
              <button className="w-full bg-black text-white py-3.5 text-[13px] font-sans tracking-widest uppercase hover:bg-gray-800 transition-colors rounded-sm shadow-sm">
                Log in
              </button>
              <button className="w-full bg-white text-black border border-black py-3.5 text-[13px] font-sans tracking-widest uppercase hover:bg-[#F4F0E8] transition-colors rounded-sm">
                Register
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="w-10 h-10 bg-[#25D366] rounded-full flex items-center justify-center text-white hover:scale-105 transition-transform shadow-md">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>

    </header>
  );
}
