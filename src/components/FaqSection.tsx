import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import { LANDING_FAQS } from "@/data/faqData";

export default function FaqSection({
  theme = "default",
  showBottomNotch = true,
  headingClassName,
  opsi3Button = false,
}: {
  theme?: "default" | "light-brand";
  showBottomNotch?: boolean;
  headingClassName?: string;
  opsi3Button?: boolean;
} = {}) {
  const isLightBrand = theme === "light-brand";

  return (
    <section
      data-theme="light"
      className={
        isLightBrand
          ? "relative w-full bg-[#F8FAFC] text-slate-900"
          : "relative w-full bg-[#f0f0f0] text-[var(--dark-main)]"
      }
    >
      <div
        className={
          isLightBrand
            ? "max-w-[1160px] mx-auto px-6 md:px-12 py-[100px]"
            : "max-w-[1160px] mx-auto px-6 md:px-12 pt-10 md:pt-16 pb-20 md:pb-28"
        }
      >
        {/* Centered Header (Eyebrow + 2-line H2) */}
        <ScrollReveal className="text-center mb-14 md:mb-20">
          {isLightBrand ? (
            <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8] mb-3">
              FAQS
            </p>
          ) : (
            <span className="inline-block rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] px-4 py-1 text-sm font-medium mb-5">
              FAQS
            </span>
          )}
          <h2
            className={
              headingClassName ??
              "text-[2.25rem] sm:text-[3rem] font-medium leading-[114%] tracking-[-0.02em] text-[var(--dark-main)]"
            }
          >
            Questions?
            <br />
            Glad you asked
          </h2>
        </ScrollReveal>

        {/* 4 Static Always-Open 2-Column Numbered Rows */}
        <div
          className={
            isLightBrand ? "divide-y divide-slate-200" : "divide-y divide-[var(--dark-main)]/15"
          }
        >
          {LANDING_FAQS.map((item, idx) => (
            <ScrollReveal key={item.number} delayMs={idx * 60}>
              <div className="group py-8 md:py-10 flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-12">
                {/* Left: Circular Number Badge + Question */}
                <div className="flex items-start gap-5 md:w-[400px] shrink-0">
                  <span
                    className={
                      isLightBrand
                        ? "w-10 h-10 rounded-full bg-[#0068A8]/12 group-hover:bg-[#E01A35] text-[#0068A8] group-hover:text-white text-lg font-semibold flex items-center justify-center shrink-0 transition-colors duration-300"
                        : "w-10 h-10 rounded-full bg-[#c3c3c3] group-hover:bg-[var(--brand-accent)] text-[#f9f9ff] text-lg font-medium flex items-center justify-center shrink-0 transition-colors duration-300"
                    }
                  >
                    {item.number}
                  </span>
                  <h3
                    className={
                      isLightBrand
                        ? "text-xl font-semibold leading-[125%] tracking-[-0.015em] text-slate-900 pt-1.5"
                        : "text-xl font-medium leading-[125%] tracking-[-0.015em] text-[var(--dark-main)] pt-1.5"
                    }
                  >
                    {item.question}
                  </h3>
                </div>

                {/* Right: Answer */}
                <p
                  className={
                    isLightBrand
                      ? "text-base leading-[155%] text-slate-600 md:max-w-[580px] w-full md:pt-1.5"
                      : "text-base leading-[155%] text-[var(--dark-main)]/80 md:max-w-[580px] w-full md:pt-1.5"
                  }
                >
                  {item.answer}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delayMs={200} className="mt-12 text-center">
          <Link
            href="/faq"
            className={
              isLightBrand
                ? "button-brand-blue inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-semibold"
                : opsi3Button
                ? "button-primary rounded-full bg-[#E01A35] text-white inline-flex items-center justify-center px-7 py-3.5 text-sm sm:text-base font-medium"
                : "inline-flex items-center justify-center rounded-full bg-[var(--dark-main)] px-7 py-3.5 text-sm sm:text-base font-medium text-[#f9f9ff] transition-colors hover:bg-[var(--brand-accent)]"
            }
          >
            <span>View More FAQs</span>
          </Link>
        </ScrollReveal>
      </div>

      {/* Bottom upward-protruding dark tab (var(--dark-main)) into CTA Section */}
      {showBottomNotch && (
        <div className="w-full bg-[#f0f0f0] -mb-[3px] relative z-10 overflow-hidden">
          <div className="h-[39px] translate-y-[1px] bg-[#030712] notch-top-dark" />
        </div>
      )}
    </section>
  );
}
