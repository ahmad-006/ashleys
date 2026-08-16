"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function UnverifiedGuard() {
  const router = useRouter();
  const toastFired = useRef(false);

  useEffect(() => {
    if (!toastFired.current) {
      toast.error("Please verify your email from your dashboard before checking out.");
      toastFired.current = true;
      router.push("/account");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-t-[#1A1A1A] border-[#EAE5DF] rounded-full animate-spin"></div>
        <p className="font-sans text-xs uppercase tracking-widest text-[#666666]">Redirecting...</p>
      </div>
    </div>
  );
}
