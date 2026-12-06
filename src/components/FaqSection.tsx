import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import { LANDING_FAQS } from "@/data/faqData";

export default function FaqSection() {
  return (
    <section
      data-theme="light"
      className="relative w-full bg-[#f0f0f0] text-[var(--dark-main)]"
    >
      <div className="max-w-[1160px] mx-auto px-6 md:px-12 pt-10 md:pt-16 pb-20 md:pb-28">
        {/* Centered Header (Eyebrow Pill + 2-line H2) */}
        <ScrollReveal className="text-center mb-14 md:mb-20">
          <span className="inline-block rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] px-4 py-1 text-sm font-medium mb-5">
            FAQS
          </span>
          <h2 className="text-[2.25rem] sm:text-[3rem] font-medium leading-[114%] tracking-[-0.02em] text-[var(--dark-main)]">
            Questions?
            <br />
            Glad you asked
          </h2>
        </ScrollReveal>

        {/* 4 Static Always-Open 2-Column Numbered Rows */}
        <div className="divide-y divide-[var(--dark-main)]/15">
          {LANDING_FAQS.map((item, idx) => (
            <ScrollReveal key={item.number} delayMs={idx * 60}>
              <div className="group py-8 md:py-10 flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-12">
                {/* Left: Circular Number Badge + Question */}
                <div className="flex items-start gap-5 md:w-[400px] shrink-0">
                  <span className="w-10 h-10 rounded-full bg-[#c3c3c3] group-hover:bg-[var(--brand-accent)] text-[#f9f9ff] text-lg font-medium flex items-center justify-center shrink-0 transition-colors duration-300">
                    {item.number}
                  </span>
                  <h3 className="text-xl font-medium leading-[125%] tracking-[-0.015em] text-[var(--dark-main)] pt-1.5">
                    {item.question}
                  </h3>
                </div>

                {/* Right: Answer */}
                <p className="text-base leading-[155%] text-[var(--dark-main)]/80 md:max-w-[580px] w-full md:pt-1.5">
                  {item.answer}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delayMs={200} className="mt-12 text-center">
          <Link
            href="/faq"
            className="inline-flex items-center justify-center rounded-full bg-[var(--dark-main)] px-7 py-3.5 text-sm sm:text-base font-medium text-[#f9f9ff] transition-colors hover:bg-[var(--brand-accent)]"
          >
            View More FAQs
          </Link>
        </ScrollReveal>
      </div>

      {/* Bottom upward-protruding dark tab (var(--dark-main)) into CTA Section */}
      <div className="w-full bg-[#f0f0f0] -mb-[3px] relative z-10 overflow-hidden">
        <div className="h-[39px] translate-y-[1px] bg-[#030712] notch-top-dark" />
      </div>
    </section>
  );
}
