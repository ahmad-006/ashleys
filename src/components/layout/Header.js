"use client";

import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="w-full flex flex-col border-b border-[#EAE5DF]">
      {/* Announcement Bar */}
      <div className="bg-[#EAE5DF] text-[#1A1A1A] text-[11px] md:text-xs py-2.5 px-4 text-center font-sans tracking-[0.15em] uppercase">
        Complimentary Shipping on Orders Over Rs. 8,000
      </div>

      {/* Main Header Container */}
      <div className="flex items-center justify-between px-6 py-8 md:px-12 max-w-[1400px] mx-auto w-full">
        
        {/* Left: Mobile Menu Toggle */}
        <div className="md:hidden flex-1">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-[#1A1A1A]">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"></path></svg>
          </button>
        </div>

        {/* Center: Logo */}
        <div className="flex-1 text-center md:text-left flex justify-center md:justify-start">
          <Link href="/" className="flex flex-col items-center md:items-start group">
            <span className="font-serif text-4xl md:text-5xl text-[#1A1A1A] tracking-tight group-hover:opacity-80 transition-opacity">Ashley's</span>
            <span className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] text-[#666666] mt-2 font-sans font-light">Unwind the beauty</span>
          </Link>
        </div>

        {/* Center/Desktop Navigation */}
        <nav className="hidden md:flex flex-1 justify-center space-x-10 font-sans text-[11px] uppercase tracking-[0.2em] text-[#4A4A4A]">
          <Link href="/" className="hover:text-black transition-colors relative after:absolute after:-bottom-2 after:left-0 after:w-0 after:h-[1px] after:bg-black hover:after:w-full after:transition-all after:duration-300">Home</Link>
          <Link href="/about" className="hover:text-black transition-colors relative after:absolute after:-bottom-2 after:left-0 after:w-0 after:h-[1px] after:bg-black hover:after:w-full after:transition-all after:duration-300">The Brand</Link>
          <Link href="/collections" className="hover:text-black transition-colors relative after:absolute after:-bottom-2 after:left-0 after:w-0 after:h-[1px] after:bg-black hover:after:w-full after:transition-all after:duration-300">Collections</Link>
          <Link href="/contact" className="hover:text-black transition-colors relative after:absolute after:-bottom-2 after:left-0 after:w-0 after:h-[1px] after:bg-black hover:after:w-full after:transition-all after:duration-300">Contact</Link>
        </nav>

        {/* Right: Icons */}
        <div className="flex-1 flex justify-end space-x-6 md:space-x-8">
          <button className="text-[#1A1A1A] hover:text-gray-500 transition-colors">
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path></svg>
          </button>
          <button className="text-[#1A1A1A] hover:text-gray-500 transition-colors hidden md:block">
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"></path></svg>
          </button>
          <button className="text-[#1A1A1A] hover:text-gray-500 transition-colors relative">
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"></path></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
