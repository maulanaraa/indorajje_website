import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import ScrollRevealText from "@/components/ScrollRevealText";

const INDONESIAN_MARKETPLACES = [
  { name: "Tokopedia", mark: "tokopedia", weight: "font-bold", tracking: "tracking-[-0.03em]" },
  { name: "Shopee", mark: "Shopee", weight: "font-bold", tracking: "tracking-[-0.02em]" },
  { name: "Lazada", mark: "Lazada", weight: "font-semibold", tracking: "tracking-[-0.02em]" },
  { name: "Blibli", mark: "blibli", weight: "font-bold", tracking: "tracking-[-0.03em]" },
  { name: "Bukalapak", mark: "Bukalapak", weight: "font-semibold", tracking: "tracking-[-0.02em]" },
  { name: "TikTok Shop", mark: "TikTok Shop", weight: "font-bold", tracking: "tracking-[-0.02em]" },
];

const MARQUEE_HALF = [...INDONESIAN_MARKETPLACES, ...INDONESIAN_MARKETPLACES];

export default function AboutMarqueeSection({
  showMoreLink = true,
}: {
  showMoreLink?: boolean;
}) {
  return (
    <section className="w-full bg-dark-step-1 text-[#f9f9ff] pt-20 md:pt-28 pb-16">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column */}
          <ScrollReveal className="lg:col-span-5 flex flex-col justify-between h-full gap-10 lg:gap-20">
            <span className="text-base md:text-lg font-normal tracking-[-0.02em] text-[#f9f9ff]/70">
              About Us
            </span>
            <p className="text-base md:text-lg leading-[145%] tracking-[-0.02em] text-[#f9f9ff]/75 max-w-md">
              IndoRaajje bridges international shoppers and businesses with
              Indonesian marketplaces and suppliers, providing a dedicated
              Indonesia warehouse suite, assisted shopping, package
              consolidation, and transparent worldwide air freight.
            </p>
          </ScrollReveal>

          {/* Right Column: Char-by-char var(--brand-accent-glow) flash reveal */}
          <div className="lg:col-span-7 flex flex-col items-start gap-8">
            <ScrollRevealText
              variant="white"
              as="h2"
              text="Shop from Indonesia and ship worldwide without borders. One Indonesia warehouse hub for assisted purchasing, consolidation, and reliable air delivery."
              className="text-[2rem] sm:text-[2.5rem] md:text-[2.75rem] font-medium leading-[112%] tracking-[-0.02em] text-[#f9f9ff]"
            />

            {showMoreLink && (
              <ScrollReveal delayMs={120}>
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-6 py-3 text-base md:text-lg font-normal tracking-[-0.02em]"
                >
                  More About Us
                </Link>
              </ScrollReveal>
            )}
          </div>
        </div>
      </div>

      {/* Infinite Indonesian Marketplace Marquee */}
      <div className="mt-20 md:mt-24 py-10 overflow-hidden">
        <div className="animate-marquee items-center">
          {[...MARQUEE_HALF, ...MARQUEE_HALF].map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              title={brand.name}
              className="mx-8 md:mx-14 shrink-0 flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity duration-300 select-none"
            >
              <span
                className={`text-xl md:text-2xl text-[#f9f9ff] whitespace-nowrap ${
                  brand.weight ?? "font-semibold"
                } ${brand.tracking ?? "tracking-normal"}`}
              >
                {brand.mark}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
