"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export default function LogoutButton({ className = "", onClickOverride }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    if (onClickOverride) onClickOverride();
    setIsLoading(true);
    await signOut({ callbackUrl: "/" });
  };

  return (
    <button 
      onClick={handleLogout}
      disabled={isLoading}
      className={`text-left font-sans text-xs uppercase tracking-widest text-[#FF4444] hover:text-[#CC0000] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? "Logging Out..." : "Log Out"}
    </button>
  );
}
