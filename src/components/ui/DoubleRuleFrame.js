"use client";

/**
 * DoubleRuleFrame
 * Signature auction-house framing device: 1px ink line + 1px brass line offset by 4px.
 */
export default function DoubleRuleFrame({ children, className = "", innerClassName = "", offset = 4 }) {
  return (
    <div className={`relative p-[1px] ${className}`}>
      {/* Outer ink hairline */}
      <div 
        className="absolute inset-0 border border-[#16130F] pointer-events-none z-10"
        style={{ margin: `-${offset}px` }}
      />
      {/* Inner brass hairline */}
      <div className="absolute inset-0 border border-[#B08D4F] pointer-events-none z-10" />
      
      {/* Framed content */}
      <div className={`relative z-0 ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
}
