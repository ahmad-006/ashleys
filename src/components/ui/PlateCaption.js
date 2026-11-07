/**
 * PlateCaption
 * Museum plate caption format: Plate {roman} — {title}
 */
export default function PlateCaption({
  plate = "I",
  title,
  subline,
  isDark = false,
  className = "",
}) {
  return (
    <div className={`flex flex-col text-left mt-2.5 ${className}`}>
      <span
        className={`text-[12px] sm:text-[13px] font-sans font-normal tracking-wide leading-tight ${
          isDark ? "text-stone-300" : "text-[#675F54]"
        }`}
      >
        <strong
          className={`font-serif italic font-medium mr-1.5 ${
            isDark ? "text-[#B08D4F]" : "text-[#7F5F33]"
          }`}
        >
          Plate {plate} —
        </strong>
        {title}
      </span>
      {subline && (
        <span
          className={`text-[11px] font-mono mt-0.5 tracking-wider ${
            isDark ? "text-stone-400" : "text-[#675F54]/80"
          }`}
        >
          {subline}
        </span>
      )}
    </div>
  );
}
