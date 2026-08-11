"use client";

import Link from 'next/link';
import { useState } from 'react';

export default function Header({ categories = [] }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
            <img src="/logo.png" alt="Ashley's" className="h-10 md:h-12 lg:h-14 object-contain group-hover:opacity-80 transition-opacity" />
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
          <div className="group py-2 cursor-pointer">
            <div className="flex items-center gap-1 hover:text-[#8A8784] transition-colors">
              <Link href="/#brand" className="inline-block whitespace-nowrap">The Brand</Link>
              <svg className="w-3 h-3 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 8.25l-7.5 7.5-7.5-7.5"></path></svg>
            </div>
            <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#8A8784] group-hover:w-full transition-all duration-300"></div>
            
            {/* The Brand Mega Menu Panel */}
            <div className="absolute left-0 top-[100%] w-full bg-white border-t border-b border-[#EAE5DF] shadow-sm opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
              <div className="max-w-[1000px] mx-auto w-full flex py-12 px-12">
                
                {/* Left: Image */}
                <div className="w-1/3 aspect-[4/5] bg-[#F4F0E8] relative overflow-hidden flex-shrink-0">
                  <div className="absolute inset-0 flex items-center justify-center text-center px-4">
                    <span className="text-[#A39B8E] font-sans text-[9px] tracking-[0.2em] uppercase font-light">Founder Portrait</span>
                  </div>
                </div>

                {/* Right: Content */}
                <div className="w-2/3 pl-16 flex flex-col justify-center">
                  <h3 className="font-serif text-3xl text-[#1A1A1A] mb-6">Meet Ashley's</h3>
                  <p className="text-[#666666] font-sans font-light leading-[1.8] text-[13px] max-w-xl mb-8">
                    Ashley's was born out of a desire to redefine modern retail by making premium quality truly accessible across all categories. Every product we curate is meticulously selected, focusing on high-performance, beautiful design, and unparalleled utility that rivals the world's most expensive lifestyle brands.
                  </p>
                  <Link href="/#brand" className="inline-block bg-[#8A8784] text-white px-8 py-4 uppercase font-sans text-[10px] tracking-[0.25em] hover:bg-[#73706D] transition-all duration-300 w-fit rounded-sm shadow-sm">
                    Read Our Full Story
                  </Link>
                </div>

              </div>
            </div>
          </div>
          
          {/* Mega Menu Trigger for Collections - Only show if >= 4 collections */}
          {categories.length >= 4 && (
            <div className="group py-2 cursor-pointer">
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
    </header>
  );
}
