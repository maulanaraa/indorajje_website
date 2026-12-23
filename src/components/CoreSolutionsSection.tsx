"use client";

import { useState, useEffect, useRef } from "react";
import { SERVICES } from "@/data/indoraajjeData";
import ScrollReveal from "@/components/ScrollReveal";
import ScrollRevealText from "@/components/ScrollRevealText";

export default function CoreSolutionsSection({
  theme = "default",
  showNotches = true,
  showTopNotch = true,
  headingClassName,
}: {
  theme?: "default" | "light-brand";
  showNotches?: boolean;
  showTopNotch?: boolean;
  headingClassName?: string;
} = {}) {
  const isLightBrand = theme === "light-brand";
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      {
        rootMargin: "-38% 0px -38% 0px",
        threshold: 0.1,
      }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="services"
      data-theme="light"
      className={
        isLightBrand
          ? "relative w-full bg-white text-slate-900 py-[100px]"
          : "relative w-full bg-[#f0f0f0] text-[var(--dark-main)]"
      }
    >
      {/* Top upward-protruding light tab into dark (#02040a) */}
      {showNotches && showTopNotch && (
        <div className="w-full bg-[#02040a] -mb-[3px] relative z-10 overflow-hidden">
          <div className="h-[39px] translate-y-[1px] bg-[#f0f0f0] notch-top-light" />
        </div>
      )}

      <div
        className={
          isLightBrand
            ? "max-w-[1320px] mx-auto px-6 md:px-12"
            : "max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-20"
        }
      >
        <ScrollReveal>
          <h2
            className={
              headingClassName
                ? `${headingClassName} text-center max-w-3xl mx-auto mb-14 md:mb-20`
                : "text-[2.25rem] sm:text-[3rem] md:text-[3.5rem] font-medium leading-[110%] tracking-[-0.02em] text-center max-w-3xl mx-auto mb-16 md:mb-24"
            }
          >
            Core Solutions for Seamless Indonesia-to-World Shipping
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Numbered Service Blocks */}
          <div
            className={
              isLightBrand
                ? "lg:col-span-6 flex flex-col divide-y divide-slate-200"
                : "lg:col-span-6 flex flex-col divide-y divide-[var(--dark-main)]/15"
            }
          >
            {SERVICES.map((service, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={service.id}
                  id={service.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  data-index={index}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  className={`scroll-mt-24 py-16 md:py-24 first:pt-4 flex items-start gap-6 md:gap-10 transition-opacity duration-400 cursor-pointer ${
                    isActive ? "opacity-100" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  <span
                    className={
                      isLightBrand
                        ? `text-sm font-bold tabular-nums pt-2 shrink-0 ${
                            isActive ? "text-[#E01A35]" : "text-[#0068A8]/60"
                          }`
                        : "text-sm font-medium tabular-nums text-[var(--dark-main)]/45 pt-2 shrink-0"
                    }
                  >
                    {service.number}
                  </span>

                  <div>
                    <ScrollRevealText
                      variant="black"
                      as="h3"
                      text={service.title}
                      className="text-[1.875rem] sm:text-[2.25rem] md:text-[2.5rem] font-bold leading-[115%] tracking-[-0.02em] mb-4"
                    />

                    <p
                      className={
                        isLightBrand
                          ? "text-base md:text-lg leading-[150%] text-slate-600 max-w-lg"
                          : "text-base md:text-lg leading-[145%] text-[var(--dark-main)]/75 max-w-lg"
                      }
                    >
                      {service.fullDesc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Tall Sticky Preview */}
          <div
            className={
              isLightBrand
                ? "lg:col-span-6 lg:sticky lg:top-24"
                : "lg:col-span-6 lg:sticky lg:top-20 lg:-mr-12"
            }
          >
            <div
              className={
                isLightBrand
                  ? "relative w-full h-[360px] sm:h-[440px] lg:h-[72vh] rounded-3xl overflow-hidden bg-[#003459] shadow-lg"
                  : "relative w-full h-[360px] sm:h-[440px] lg:h-[76vh] rounded-2xl lg:rounded-r-none overflow-hidden bg-[var(--dark-main)]"
              }
            >
              {/* Left-edge beveled light notch cutout (default theme only) */}
              {!isLightBrand && (
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute -left-px top-1/2 -translate-y-1/2 w-7 h-44 bg-[#f0f0f0] z-20"
                  style={{
                    clipPath: "polygon(0 0, 100% 18%, 100% 82%, 0 100%)",
                  }}
                />
              )}

              {SERVICES.map((service, index) => (
                <img
                  key={service.id}
                  src={service.image}
                  alt={service.title}
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                    index === activeIndex
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-105"
                  }`}
                />
              ))}
              <div
                className={
                  isLightBrand
                    ? "absolute inset-x-0 bottom-0 p-6 md:p-8 bg-gradient-to-t from-[#002847]/90 via-[#003E6B]/45 to-transparent text-white z-10"
                    : "absolute inset-x-0 bottom-0 p-6 md:p-8 bg-gradient-to-t from-[var(--dark-main)]/85 via-[var(--dark-main)]/35 to-transparent text-[#f9f9ff] z-10"
                }
              >
                <span className="text-xs uppercase tracking-widest text-white font-semibold">
                  {SERVICES[activeIndex].number} / {String(SERVICES.length).padStart(2, "0")}
                </span>
                <p className="text-xl font-semibold mt-1">
                  {SERVICES[activeIndex].title}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom upward-protruding dark tab (var(--dark-main)) */}
      {showNotches && (
        <div className="w-full bg-[#f0f0f0] -mb-[3px] relative z-10 overflow-hidden">
          <div className="h-[39px] translate-y-[1px] bg-[#02040a] notch-top-dark" />
        </div>
      )}
    </section>
  );
}
