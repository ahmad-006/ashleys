import Link from "next/link";

/**
 * Breadcrumbs Primitive (Spec G-5, CP-2, PL-1, PD-1)
 * Accessible navigation breadcrumbs with schema.org JSON-LD:
 * - Proper semantic <nav aria-label="Breadcrumb"> and <ol> list.
 * - Current active page marked with aria-current="page".
 * - Tabular lining figures, luxury editorial slash delimiters.
 * - Outputs Google-compliant BreadcrumbList structured data.
 */
export default function Breadcrumbs({
  items = [],
  isDark = false,
  className = "",
}) {
  if (!items || items.length === 0) return null;

  const breadcrumbListJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href
        ? `${process.env.NEXT_PUBLIC_SITE_URL || "https://ashleys.pk"}${item.href}`
        : undefined,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbListJsonLd) }}
      />
      <nav
        aria-label="Breadcrumb"
        className={`flex items-center text-xs font-sans uppercase tracking-[0.12em] ${className}`}
      >
        <ol className="flex items-center flex-wrap gap-x-2 gap-y-1">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={index} className="flex items-center gap-2">
                {isLast ? (
                  <span
                    aria-current="page"
                    className={`font-semibold ${
                      isDark ? "text-[#F7F3EC]" : "text-[#16130F]"
                    }`}
                  >
                    {item.label}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.href || "/"}
                      className={`transition-colors ${
                        isDark
                          ? "text-stone-400 hover:text-[#B08D4F]"
                          : "text-[#675F54] hover:text-[#16130F]"
                      }`}
                    >
                      {item.label}
                    </Link>
                    <span
                      className={`select-none ${
                        isDark ? "text-stone-600" : "text-[#DDD5C5]"
                      }`}
                      aria-hidden="true"
                    >
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
