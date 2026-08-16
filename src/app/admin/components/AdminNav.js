"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav() {
  const pathname = usePathname();

  const links = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/orders", label: "Orders" },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/categories", label: "Categories" },
    { href: "/admin/storefront", label: "Storefront" },
  ];

  return (
    <nav className="flex-1 px-4 py-4 md:p-6 flex flex-row md:flex-col gap-6 md:gap-6 font-sans text-[11px] uppercase tracking-widest overflow-x-auto whitespace-nowrap scrollbar-hide">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`transition-colors border-b-2 md:border-b-0 md:border-l-2 -ml-[2px] pl-[2px] md:pl-4 pb-1 md:pb-0 ${
              isActive 
                ? "text-[#1A1A1A] border-[#1A1A1A] font-bold" 
                : "text-[#8A8784] border-transparent hover:text-[#1A1A1A]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
