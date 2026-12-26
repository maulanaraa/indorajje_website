import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import ScrollRevealText from "@/components/ScrollRevealText";
import SpotlightGridOverlay from "@/components/SpotlightGridOverlay";

export default function CtaSection() {
  return (
    <SpotlightGridOverlay className="relative z-20 -mt-[2px] w-full bg-dark-step-4 text-[#f9f9ff] py-24 md:py-32 overflow-hidden">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 text-center">
        <ScrollRevealText
          variant="white"
          as="h2"
          text="Ready to Ship from Indonesia?"
          className="text-[2.25rem] sm:text-[3rem] md:text-[3.5rem] font-medium leading-[110%] tracking-[-0.02em] max-w-2xl mx-auto mb-5"
        />

        <ScrollReveal delayMs={100}>
          <p className="text-base md:text-lg text-[#f9f9ff]/75 max-w-2xl mx-auto mb-10 leading-[150%]">
            Whether you are ordering personal items or managing recurring
            shipments, our team is ready to deliver worldwide.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/rates"
              className="button-primary rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] inline-flex items-center justify-center px-7 py-3.5 text-base md:text-lg font-medium tracking-[-0.02em]"
            >
              <span>Check Shipping Rates</span>
            </Link>
            <a
              href="https://wa.me/6281110003339"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-7 py-3.5 text-base md:text-lg font-normal tracking-[-0.02em]"
            >
              Contact Our Team
            </a>
          </div>
        </ScrollReveal>
      </div>
    </SpotlightGridOverlay>
  );
}
