/**
 * Container Primitive (Spec G-2)
 * Enforces unified luxury page bounds and gutters across all viewports:
 * - Desktop: max 1440px with 64px gutters (px-16)
 * - Tablet: 32px gutters (px-8)
 * - Mobile: 16px gutters (px-4)
 */
export default function Container({
  as: Component = "div",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
