import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";
import AdminNav from "./components/AdminNav";

import { prisma } from "@/lib/db";

const playfair = Playfair_Display({ subsets: ['latin'], style: ['italic', 'normal'] });

export const metadata = {
  title: "Admin Dashboard | Ashley's",
  description: "Ashley's Administrative Control Panel",
};

export default async function AdminLayout({ children }) {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect("/"); // Redirect non-admins to homepage
  }

  const dbUser = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (!dbUser || dbUser.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col md:flex-row">
      {/* Admin Sidebar / Top Nav on Mobile */}
      <aside className="w-full md:w-64 bg-white border-b md:border-r md:border-b-0 border-[#EAE5DF] flex flex-col flex-shrink-0 sticky top-0 z-40 md:h-screen">
        <div className="p-4 md:p-6 border-b md:border-b-0 border-[#EAE5DF] flex justify-between items-center md:block">
          <Link href="/admin" className={`font-serif text-xl md:text-2xl tracking-wide text-[#1A1A1A] ${playfair.className}`}>
            Ashley's <span className="md:block italic text-[#8A8784]">Admin</span>
          </Link>
          <Link href="/" className="md:hidden font-sans text-[9px] uppercase tracking-widest text-[#8A8784] hover:text-[#1A1A1A] transition-colors">
            Store &rarr;
          </Link>
        </div>
        
        <AdminNav />
        
        <div className="hidden md:block p-6 border-t border-[#EAE5DF]">
          <Link href="/" className="font-sans text-[10px] uppercase tracking-widest text-[#8A8784] hover:text-[#1A1A1A] transition-colors">
            &larr; Back to Store
          </Link>
        </div>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 p-4 md:p-12 overflow-y-auto custom-scrollbar md:h-screen">
        {children}
      </main>
    </div>
  );
}
