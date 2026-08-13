"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { mergeCartWithDb } from "@/app/actions/cart";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCredentialsLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        // Merge guest cart items into DB before redirecting
        const guestItems = useCartStore.getState().items;
        if (guestItems.length > 0) {
          await mergeCartWithDb(guestItems);
        }
        window.location.href = callbackUrl;
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl });
  };

  return (
    <div className="w-full">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-sans text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleCredentialsLogin} className="flex flex-col gap-5">
        <div>
          <label className="block font-sans text-xs uppercase tracking-widest text-[#1A1A1A] mb-2">Email Address</label>
          <input 
            type="email" 
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-14 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors"
          />
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block font-sans text-xs uppercase tracking-widest text-[#1A1A1A]">Password</label>
            <Link href="#" className="font-sans text-[10px] text-[#666666] hover:text-[#1A1A1A] underline transition-colors">Forgot?</Link>
          </div>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"} 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 border border-[#EAE5DF] bg-transparent px-4 pr-12 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8784] hover:text-[#1A1A1A] transition-colors"
            >
              {showPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              )}
            </button>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full h-14 bg-[#1A1A1A] text-white font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#3A3532] transition-colors mt-2 disabled:opacity-50 flex items-center justify-center"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div className="my-8 flex items-center">
        <div className="flex-1 h-[1px] bg-[#EAE5DF]"></div>
        <span className="px-4 font-sans text-[10px] uppercase tracking-widest text-[#8A8784]">Or Continue With</span>
        <div className="flex-1 h-[1px] bg-[#EAE5DF]"></div>
      </div>

      <button 
        onClick={handleGoogleLogin}
        type="button"
        className="w-full h-14 bg-white border border-[#EAE5DF] flex items-center justify-center gap-3 hover:bg-gray-50 hover:border-[#1A1A1A] cursor-pointer transition-all duration-300"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        <span className="font-sans text-xs font-medium text-[#1A1A1A]">Google</span>
      </button>

      <div className="mt-8 text-center">
        <span className="font-sans text-xs text-[#666666]">Don&apos;t have an account? </span>
        <Link href="/register" className="font-sans text-xs text-[#1A1A1A] underline font-medium hover:text-[#8A8784] transition-colors">Create one</Link>
      </div>
    </div>
  );
}
