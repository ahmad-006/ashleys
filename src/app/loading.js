export default function Loading() {
  return (
    <div className="fixed inset-0 z-[200] bg-[#FDFBF7] flex flex-col items-center justify-center min-h-[100dvh] w-full">
      <div className="flex flex-col items-center animate-pulse">
        <span className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#1A1A1A] tracking-tight mb-4">
          Ashley's
        </span>
        <div className="w-12 h-[1px] bg-[#8A8784] mb-4"></div>
        <span className="text-[9px] uppercase tracking-[0.4em] text-[#666666] font-sans font-light">
          Quality worth finding
        </span>
      </div>
    </div>
  );
}
