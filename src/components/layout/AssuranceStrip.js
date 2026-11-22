import Container from "@/components/ui/Container";

/**
 * AssuranceStrip
 * Spec §5.3: 64px high, bg --paper, top/bottom hairlines.
 * 4 verifiable facts with subtle dividers. Mobile horizontal scroll-snap.
 */
export default function AssuranceStrip() {
  const items = [
    {
      title: "Authenticity Guaranteed",
      desc: "Archival provenance & pure materials",
      icon: (
        <svg className="w-5 h-5 text-[#16130F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      title: "Limited Runs, Never Restocked",
      desc: "Strictly first come, first served",
      icon: (
        <svg className="w-5 h-5 text-[#16130F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      title: "Nationwide Delivery",
      desc: "Fast tracked courier across Pakistan",
      icon: (
        <svg className="w-5 h-5 text-[#16130F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
    {
      title: "Secure Payments",
      desc: "Cash on Delivery & Bank Transfer",
      icon: (
        <svg className="w-5 h-5 text-[#16130F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-full bg-[#F7F3EC] border-b border-[#DDD5C5]">
      <Container>
        <div className="flex items-center justify-between overflow-x-auto scrollbar-hide py-4 lg:py-0 lg:h-16 gap-6 sm:gap-8 divide-x divide-[#DDD5C5]">
          {items.map((item, idx) => (
            <div
              key={item.title}
              className={`flex items-center gap-3 shrink-0 ${
                idx > 0 ? "pl-6 sm:pl-8" : ""
              } min-w-[220px] lg:min-w-0 flex-1`}
            >
              <div className="shrink-0">{item.icon}</div>
              <div className="flex flex-col">
                <span className="text-[12px] sm:text-[13px] font-sans font-semibold uppercase tracking-[0.08em] text-[#16130F] leading-tight">
                  {item.title}
                </span>
                <span className="text-[11px] font-sans text-[#675F54] font-normal leading-tight mt-0.5">
                  {item.desc}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
