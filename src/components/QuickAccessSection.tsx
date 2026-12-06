import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import SpotlightGridOverlay from "@/components/SpotlightGridOverlay";

export default function QuickAccessSection() {
  return (
    <SpotlightGridOverlay className="relative w-full bg-dark-step-3 text-[#f9f9ff] min-h-[75vh] md:min-h-[85vh] flex items-center justify-center py-32 md:py-44 overflow-hidden">
      <ScrollReveal className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 text-center">
        <p className="text-base md:text-lg font-normal tracking-[-0.02em] text-[#f9f9ff]/75 mb-4">
          Quick access to essential tools
        </p>
        <h2 className="text-[2.25rem] sm:text-[3rem] md:text-[3.5rem] font-medium leading-[110%] tracking-[-0.02em] mb-10">
          Already Shipping with IndoRaajje?
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/track"
            className="button-primary-white rounded-full bg-[#f9f9ff] text-[var(--dark-main)] inline-flex items-center justify-center px-7 py-3.5 text-base md:text-lg font-medium tracking-[-0.02em]"
          >
            <span>Track a Shipment</span>
          </Link>
          <Link
            href="/rates"
            className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-7 py-3.5 text-base md:text-lg font-normal tracking-[-0.02em]"
          >
            Check Shipping Rates
          </Link>
        </div>
      </ScrollReveal>
    </SpotlightGridOverlay>
  );
}
