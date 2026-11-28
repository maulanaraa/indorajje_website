export type CurrencyCode = "USD" | "IDR" | "MVR";

/**
 * Renders a crisp inline SVG country flag for USD, IDR, or MVR
 * so flags display consistently across all OSes including Windows.
 */
export function CurrencyFlag({
  currency,
  className = "h-3 w-4 shrink-0 rounded-[2px] border border-slate-200/80",
}: {
  currency: CurrencyCode;
  className?: string;
}) {
  if (currency === "IDR") {
    return (
      <svg
        viewBox="0 0 16 12"
        className={className}
        aria-hidden="true"
      >
        <rect width="16" height="6" fill="#CE1126" />
        <rect y="6" width="16" height="6" fill="#FFFFFF" />
      </svg>
    );
  }

  if (currency === "MVR") {
    return (
      <svg
        viewBox="0 0 16 12"
        className={className}
        aria-hidden="true"
      >
        <rect width="16" height="12" fill="#D21034" />
        <rect x="3" y="2.5" width="10" height="7" fill="#007E3A" />
        <circle cx="8.6" cy="6" r="2" fill="#FFFFFF" />
        <circle cx="9.3" cy="6" r="1.7" fill="#007E3A" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 12"
      className={className}
      aria-hidden="true"
    >
      <rect width="16" height="12" fill="#FFFFFF" />
      <rect y="0" width="16" height="1.7" fill="#B22234" />
      <rect y="3.4" width="16" height="1.7" fill="#B22234" />
      <rect y="6.8" width="16" height="1.7" fill="#B22234" />
      <rect y="10.2" width="16" height="1.8" fill="#B22234" />
      <rect width="7.2" height="6.8" fill="#3C3B6E" />
    </svg>
  );
}
