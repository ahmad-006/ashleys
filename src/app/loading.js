/**
 * Root Loading Indicator (Spec LD-1 P0)
 * Completely removes the full-screen blocking overlay so route transitions remain fluid.
 * Renders an unobtrusive, non-blocking top progress line.
 */
export default function Loading() {
  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-[#DDD5C5]/40 pointer-events-none overflow-hidden"
      role="progressbar"
      aria-label="Loading page content"
    >
      <div className="h-full bg-[#16130F] w-1/3 animate-pulse" />
    </div>
  );
}
