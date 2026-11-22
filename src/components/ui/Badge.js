/**
 * Badge Primitive (Spec §5.3 / §6.1 / VT-1)
 * Single badge priority resolver per card/lot.
 * Priority order: Sold out > Sale (−%) > Low stock > New
 * - On light surfaces: high-contrast background with soft border.
 * - On dark surfaces (e.g. The Vault): uses outlined brass/gold chips (VT-1) to avoid harsh red color vibration.
 */
export default function Badge({
  type, // "sold_out" | "sale" | "low" | "new" | "brass"
  discountPercent,
  remaining,
  isDark = false,
  className = "",
}) {
  if (!type) return null;

  const lightConfigs = {
    sold_out: {
      text: "Sold Out",
      className: "bg-[#16130F] text-[#F7F3EC] border border-[#16130F]",
    },
    sale: {
      text: discountPercent ? `−${discountPercent}%` : "Sale",
      className:
        "bg-[#F9E6E3]/95 text-[#A8231B] border border-[#A8231B]/30 backdrop-blur-xs",
    },
    low: {
      text: remaining ? `Only ${remaining} left` : "Low Stock",
      className:
        "bg-[#FBEFD3]/95 text-[#7A4F00] border border-[#7A4F00]/30 backdrop-blur-xs",
    },
    new: {
      text: "New Drop",
      className:
        "bg-[#F7F3EC]/95 text-[#16130F] border border-[#DDD5C5] backdrop-blur-xs",
    },
    brass: {
      text: "Vault Lot",
      className:
        "bg-[#EADFC8] text-[#7F5F33] border border-[#B08D4F]/40 backdrop-blur-xs",
    },
  };

  // Dark variant configuration (VT-1: Outlined brass chips on forest dark)
  const darkConfigs = {
    sold_out: {
      text: "Sold Out",
      className: "bg-white/10 text-stone-300 border border-white/20",
    },
    sale: {
      text: discountPercent ? `−${discountPercent}%` : "Vault Pricing",
      className: "bg-transparent text-[#B08D4F] border border-[#B08D4F]",
    },
    low: {
      text: remaining ? `Only ${remaining} left` : "Rarest Lot",
      className: "bg-transparent text-[#B08D4F] border border-[#B08D4F]",
    },
    new: {
      text: "Vault Release",
      className: "bg-transparent text-[#F7F3EC] border border-white/30",
    },
    brass: {
      text: "Curated Lot",
      className: "bg-transparent text-[#B08D4F] border border-[#B08D4F]",
    },
  };

  const config = (isDark ? darkConfigs : lightConfigs)[type];
  if (!config) return null;

  return (
    <span
      className={`inline-flex items-center justify-center h-6 px-2.5 text-[11px] font-sans font-semibold uppercase tracking-[0.08em] rounded-none shadow-xs select-none ${config.className} ${className}`}
    >
      {config.text}
    </span>
  );
}
