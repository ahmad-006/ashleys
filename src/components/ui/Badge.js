/**
 * Badge
 * Spec §5.3 / §6.1: Single badge priority per card.
 * Priority order: Sold out > Sale (−%) > Low stock (≤ 5) > New
 * Backdrop: rgba(247,243,236,0.92) for guaranteed WCAG AA contrast.
 */
export default function Badge({
  type, // sold_out | sale | low | new
  discountPercent,
  remaining,
  className = "",
}) {
  if (!type) return null;

  const config = {
    sold_out: {
      text: "Sold Out",
      className: "bg-[#16130F] text-[#F7F3EC] border border-[#16130F]",
    },
    sale: {
      text: discountPercent ? `−${discountPercent}%` : "Sale",
      className:
        "bg-[#F9E6E3]/95 text-[#A8231B] border border-[#A8231B]/30 backdrop-blur-sm",
    },
    low: {
      text: remaining ? `Only ${remaining} left` : "Low Stock",
      className:
        "bg-[#FBEFD3]/95 text-[#7A4F00] border border-[#7A4F00]/30 backdrop-blur-sm",
    },
    new: {
      text: "New Drop",
      className:
        "bg-[#F7F3EC]/92 text-[#16130F] border border-[#DDD5C5] backdrop-blur-sm",
    },
  }[type];

  if (!config) return null;

  return (
    <span
      className={`inline-flex items-center justify-center h-6 px-2.5 text-[11px] font-sans font-semibold uppercase tracking-[0.08em] rounded-none shadow-xs ${config.className} ${className}`}
    >
      {config.text}
    </span>
  );
}
