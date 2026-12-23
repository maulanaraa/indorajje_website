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
  opsi3Content = false,
}: {
  showMoreLink?: boolean;
  opsi3Content?: boolean;
}) {
  return (
    <section
      className={`w-full bg-dark-step-1 text-[#f9f9ff] pt-20 md:pt-28 ${
        opsi3Content ? "pb-28 md:pb-36" : "pb-16"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {opsi3Content ? (
            <>
              <ScrollReveal className="lg:col-span-5 flex flex-col justify-between h-full gap-8 lg:gap-12">
                <span className="text-base md:text-lg font-normal tracking-[-0.02em] text-[#f9f9ff]/70">
                  About Us
                </span>
                <div className="space-y-4 max-w-md">
                  <p className="text-sm md:text-base leading-relaxed tracking-[-0.01em] text-[#f9f9ff]/80">
                    At Indoraajje Express, we believe that distance should never be a barrier to connection.
                  </p>
                  <p className="text-sm md:text-base leading-relaxed tracking-[-0.01em] text-[#f9f9ff]/80">
                    We are an international shipping and delivery service based in Indonesia, dedicated to making global shipping simple, reliable, and accessible for everyone.
                  </p>
                  <p className="pt-4 border-t border-white/15 text-base font-semibold tracking-[-0.01em] text-white">
                    Indoraajje Express &ndash; Your World, Our Connection.
                  </p>
                </div>
              </ScrollReveal>

              <div className="lg:col-span-7 flex flex-col items-start gap-6">
                <ScrollRevealText
                  variant="white"
                  as="h2"
                  text="Connecting the World, Delivering Beyond Borders."
                  className="text-[2.25rem] sm:text-[2.75rem] md:text-[3.25rem] font-medium leading-[110%] tracking-[-0.02em] text-[#f9f9ff]"
                />
                <div className="space-y-4 text-base md:text-lg leading-[155%] tracking-[-0.01em] text-[#f9f9ff]/80 max-w-2xl">
                  <p>
                    From personal packages and important documents to business shipments and shopping assistance, we help connect people and businesses across borders with care and commitment.
                  </p>
                  <p>
                    Our mission is simple: to make every shipment a smooth journey and every delivery a promise fulfilled.
                  </p>
                </div>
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
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>

      {/* Infinite Indonesian Marketplace Marquee */}
      {!opsi3Content && (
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
      )}
    </section>
  );
}
