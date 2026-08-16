"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { mergeCartWithDb } from "@/app/actions/cart";
import { toast } from "sonner";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot Password States
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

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

  const handleSendResetOTP = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Reset code sent.");
        setForgotStep(2);
      } else {
        setError(data.error || "Failed to send reset code.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit code.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password reset successfully! You can now log in.");
        setIsForgotPasswordMode(false);
        setForgotStep(1);
        setPassword("");
        setOtp("");
        setNewPassword("");
      } else {
        setError(data.error || "Failed to reset password.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (isForgotPasswordMode) {
    return (
      <div className="w-full">
        {error && (
          <div className="mb-6 p-4 bg-[#FFF5F5] border border-[#FFCCCC] text-[#CC0000] text-xs font-sans text-center">
            {error}
          </div>
        )}

        <div className="mb-8">
          <h2 className="font-serif text-2xl text-[#1A1A1A] mb-2">Reset Password</h2>
          <p className="font-sans text-[11px] uppercase tracking-widest text-[#666666]">
            {forgotStep === 1 ? "Enter your email to receive a 6-digit code." : `We sent a code to ${email}`}
          </p>
        </div>

        {forgotStep === 1 ? (
          <form onSubmit={handleSendResetOTP} className="flex flex-col gap-5">
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">Email Address</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                className="w-full h-14 border border-[#EAE5DF] bg-transparent px-4 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-[0.2em] font-medium hover:bg-[#3A3532] transition-colors mt-2 disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
            <button 
              type="button" 
              onClick={() => { setIsForgotPasswordMode(false); setError(""); }}
              disabled={loading}
              className="w-full h-14 border border-[#EAE5DF] text-[#1A1A1A] font-sans text-[10px] uppercase tracking-[0.2em] font-medium hover:bg-[#FDFBF7] transition-colors disabled:opacity-50"
            >
              Back to Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">6-Digit Code</label>
              <input 
                type="text" 
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                autoFocus
                placeholder="000000"
                className="w-full h-14 border border-[#EAE5DF] bg-transparent px-4 font-mono text-center tracking-[0.5em] text-lg focus:outline-none focus:border-[#1A1A1A] transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">New Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-14 border border-[#EAE5DF] bg-transparent px-4 pr-12 font-sans text-sm focus:outline-none focus:border-[#1A1A1A] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8784] hover:text-[#1A1A1A] transition-colors cursor-pointer"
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
              className="w-full h-14 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-[0.2em] font-medium hover:bg-[#3A3532] transition-colors mt-2 disabled:opacity-50"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
            <button 
              type="button" 
              onClick={() => { setForgotStep(1); setError(""); setOtp(""); setNewPassword(""); }}
              disabled={loading}
              className="w-full text-center font-sans text-[10px] uppercase tracking-[0.2em] text-[#666666] hover:text-[#1A1A1A] transition-colors mt-2"
            >
              Wrong email? Go back
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      {error && (
        <div className="mb-6 p-4 bg-[#FFF5F5] border border-[#FFCCCC] text-[#CC0000] text-xs font-sans text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleCredentialsLogin} className="flex flex-col gap-5">
        <div>
          <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] mb-2">Email Address</label>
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
            <label className="block font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A]">Password</label>
            <button 
              type="button" 
              onClick={() => { setIsForgotPasswordMode(true); setError(""); }}
              className="font-sans text-[10px] uppercase tracking-widest text-[#666666] hover:text-[#1A1A1A] transition-colors cursor-pointer"
            >
              Forgot?
            </button>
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
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8784] hover:text-[#1A1A1A] transition-colors cursor-pointer"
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
          className="w-full h-14 bg-[#1A1A1A] text-white font-sans text-[10px] uppercase tracking-[0.2em] font-medium hover:bg-[#3A3532] transition-colors mt-2 disabled:opacity-50 flex items-center justify-center"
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
        className="w-full h-14 bg-white border border-[#EAE5DF] flex items-center justify-center gap-3 hover:bg-[#FDFBF7] hover:border-[#1A1A1A] cursor-pointer transition-all duration-300"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        <span className="font-sans text-[10px] uppercase tracking-widest font-medium text-[#1A1A1A]">Google</span>
      </button>

      <div className="mt-8 text-center">
        <span className="font-sans text-[10px] uppercase tracking-widest text-[#666666]">Don't have an account? </span>
        <Link href="/register" className="font-sans text-[10px] uppercase tracking-widest text-[#1A1A1A] underline font-medium hover:text-[#8A8784] transition-colors">Create one</Link>
      </div>
    </div>
  );
}
