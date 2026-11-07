"use client";

import Link from "next/link";

/**
 * Catalogue Button
 * Spec §6.2: Sharp 0px radius, 13px/600 uppercase tracking 0.1em.
 * Heights: lg (52px), md (44px), sm (36px).
 */
export default function Button({
  children,
  variant = "primary", // primary | secondary | tertiary | light | brass
  size = "md", // lg (52px) | md (44px) | sm (36px)
  href,
  onClick,
  disabled = false,
  loading = false,
  className = "",
  type = "button",
  target,
  rel,
  ...props
}) {
  const sizeClasses = {
    lg: "h-[52px] px-8 text-[13px]",
    md: "h-[44px] px-6 text-[12px] sm:text-[13px]",
    sm: "h-[36px] px-4 text-[11px] sm:text-[12px]",
  }[size] || "h-[44px] px-6 text-[13px]";

  const variantClasses = {
    primary:
      "bg-[#16130F] text-[#F7F3EC] hover:bg-[#33302B] active:bg-black border border-[#16130F] shadow-sm",
    secondary:
      "bg-transparent text-[#16130F] border border-[#16130F] hover:bg-[#16130F] hover:text-[#F7F3EC]",
    tertiary:
      "bg-transparent text-[#16130F] border-b border-[#B08D4F] hover:text-[#7F5F33] p-0 h-auto rounded-none tracking-widest",
    light:
      "bg-[#F7F3EC] text-[#16130F] border border-[#F7F3EC] hover:bg-white hover:text-black shadow-md",
    brass:
      "bg-[#B08D4F] text-[#16130F] border border-[#B08D4F] hover:bg-[#9E7B3E] active:bg-[#8D6B30] font-semibold",
  }[variant] || "";

  const baseClasses =
    "inline-flex items-center justify-center font-sans font-semibold uppercase tracking-[0.1em] transition-all duration-200 select-none cursor-pointer rounded-none disabled:opacity-50 disabled:cursor-not-allowed";

  const focusClasses =
    "focus-visible:outline-2 focus-visible:outline-[#16130F] focus-visible:outline-offset-2";

  const combinedClasses = `${baseClasses} ${variant !== "tertiary" ? sizeClasses : ""} ${variantClasses} ${focusClasses} ${className}`;

  if (href) {
    return (
      <Link
        href={href}
        className={combinedClasses}
        target={target}
        rel={rel}
        {...props}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={combinedClasses}
      {...props}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Loading</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
