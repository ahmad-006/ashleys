"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";

export default function ForceLogout() {
  useEffect(() => {
    signOut({ callbackUrl: "/login" });
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-t-[#1A1A1A] border-[#EAE5DF] rounded-full animate-spin"></div>
        <p className="font-sans text-xs uppercase tracking-widest text-[#666666]">Securing Session...</p>
      </div>
    </div>
  );
}
