/**
 * StockMeter
 * Minimalist 2px real-scarcity meter:
 * Thin track + ink/brass fill + text e.g. "38 of 120 remaining" or "Only 3 left"
 */
export default function StockMeter({
  remaining = 0,
  total = 0,
  isDark = false,
  className = "",
  showProgress = true,
}) {
  if (total <= 0 && remaining <= 0) return null;

  const totalCount = total > 0 ? total : Math.max(remaining, 10);
  const percentage = Math.min(100, Math.max(0, (remaining / totalCount) * 100));

  const isCritical = remaining <= 5;
  const labelText = isCritical
    ? `Only ${remaining} left`
    : `${remaining} of ${totalCount} remaining`;

  return (
    <div
      className={`w-full flex flex-col gap-1.5 ${className}`}
      role="progressbar"
      aria-valuenow={remaining}
      aria-valuemin={0}
      aria-valuemax={totalCount}
      aria-label={labelText}
    >
      {showProgress && (
        <div
          className={`w-full h-[2px] overflow-hidden ${
            isDark ? "bg-white/20" : "bg-[#DDD5C5]"
          }`}
        >
          <div
            className={`h-full transition-all duration-500 ${
              isDark ? "bg-[#B08D4F]" : "bg-[#16130F]"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}

      <div className="flex items-center justify-between text-xs tabular-nums">
        <span
          className={`font-mono text-[11px] sm:text-xs tracking-wider ${
            isCritical
              ? isDark
                ? "text-[#B08D4F] font-semibold"
                : "text-[#7A4F00] font-semibold"
              : isDark
              ? "text-stone-300"
              : "text-[#675F54]"
          }`}
        >
          {labelText}
        </span>
      </div>
    </div>
  );
}
