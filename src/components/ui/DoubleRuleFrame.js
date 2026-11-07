"use client";

/**
 * DoubleRuleFrame
 * Signature auction-house framing device:
 * 1px ink line (locked to outer grid boundary) + 1px brass line inset by 4px.
 * Strictly on-grid with zero negative margin bleed.
 */
export default function DoubleRuleFrame({ children, className = "", innerClassName = "", offset = 4 }) {
  return (
    <div className={`relative ${className}`}>
      {/* Outer ink hairline: sits flush with grid boundary */}
      <div className="absolute inset-0 border border-[#16130F] pointer-events-none z-20" />
      
      {/* Inner brass hairline: offset cleanly inward */}
      <div 
        className="absolute border border-[#B08D4F] pointer-events-none z-20" 
        style={{ 
          top: `${offset}px`, 
          left: `${offset}px`, 
          right: `${offset}px`, 
          bottom: `${offset}px` 
        }} 
      />
      
      {/* Framed content */}
      <div className={`relative z-0 ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
}
