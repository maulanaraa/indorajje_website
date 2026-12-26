import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutMarqueeSection from "@/components/AboutMarqueeSection";
import CoreSolutionsSection from "@/components/CoreSolutionsSection";
import QuickAccessSection from "@/components/QuickAccessSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import { RateCalculator } from "@/components/RateCalculator";
import FaqSection from "@/components/FaqSection";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/Footer";
import { OFFICIAL_MARKETPLACES } from "@/data/indoraajjeData";

const OPSI3_SECTION_HEADING =
  "text-[1.875rem] sm:text-[2.5rem] md:text-[3rem] font-medium leading-[110%] tracking-[-0.02em]";

export default function Opsi3Page() {
  return (
    <div
      style={
        {
          "--brand-accent": "#E01A35",
          "--brand-accent-rgb": "255, 255, 255",
          "--brand-accent-hover": "#b8142b",
          "--dark-main": "#070a0f",
          "--accent-red": "#E01A35",
        } as React.CSSProperties
      }
      className="opsi3-theme min-h-screen flex flex-col bg-[#0068A8] text-white"
    >
      <style>{`
        .opsi3-theme {
          --dark-main: #070a0f;
          --brand-accent: #E01A35;
          --brand-accent-hover: #b8142b;
          background-color: #0068A8 !important;
        }
        .opsi3-theme main > section:first-of-type {
          --dark-main: #0068A8;
        }
        .opsi3-theme [class*="bg-dark-"],
        .opsi3-theme .notch-top-dark,
        .opsi3-theme .bg-black,
        .opsi3-theme [class*="02050c"],
        .opsi3-theme [class*="02040a"],
        .opsi3-theme [class*="010205"],
        .opsi3-theme [class*="030712"],
        .opsi3-theme [class*="010308"],
        .opsi3-theme [class*="0a0f16"],
        .opsi3-theme [class*="0b1118"],
        .opsi3-theme [class*="10151b"],
        .opsi3-theme [class*="0d1218"],
        .opsi3-theme [class*="121922"],
        .opsi3-theme [class*="161e29"],
        .opsi3-theme .bg-slate-900,
        .opsi3-theme .bg-slate-950 {
          background: #0068A8 !important;
        }
        .opsi3-theme .bg-dark-step-1 {
          background: #0068A8 !important;
        }
        .opsi3-theme .bg-dark-step-2,
        .opsi3-theme .bg-dark-step-3 {
          background: linear-gradient(180deg, #0068A8 0%, #0082CC 50%, #0068A8 100%) !important;
        }
        .opsi3-theme .bg-dark-step-4 {
          background: linear-gradient(180deg, #0068A8 0%, #0077BE 100%) !important;
        }
        .opsi3-theme .bg-dark-step-5,
        .opsi3-theme footer {
          background: linear-gradient(180deg, #0077BE 0%, #0082CC 100%) !important;
        }
        .opsi3-theme footer a:hover {
          color: #ffffff !important;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .opsi3-theme .bg-slate-50 {
          background-color: #ffffff !important;
        }
        .opsi3-theme [class*="b62235"],
        .opsi3-theme .text-red-500,
        .opsi3-theme .text-red-600 {
          color: #E01A35 !important;
        }
      `}</style>
      <Navbar logoVariant="opsi1" />
      <main className="flex-1">
        <HeroSection opsi3Hero />
        <AboutMarqueeSection opsi3Content showMoreLink={false} />

        {/* Official Indonesian Marketplaces — Match CoreSolutions Background (#f0f0f0) */}
        <section data-theme="light" className="relative w-full bg-[#f0f0f0] text-[#070a0f]">
          <div className="w-full bg-[#0068A8] -mb-[3px] relative z-10 overflow-hidden">
            <div className="h-[39px] translate-y-[1px] bg-[#f0f0f0] notch-top-light" />
          </div>
          <div className="py-[72px] md:py-[88px] overflow-hidden">
            <div className="mx-auto max-w-[1320px] px-6 md:px-12 mb-10 sm:mb-12">
              <p className="text-center text-xs font-bold uppercase tracking-wider text-[#0068A8]">
                Shop Directly from Official Indonesian Marketplaces
              </p>
            </div>
            <div className="relative w-full overflow-hidden">
              <div
                className="animate-marquee items-center"
                style={{ animationDuration: "45s" }}
              >
                {[...OFFICIAL_MARKETPLACES, ...OFFICIAL_MARKETPLACES].map((m, idx) => (
                  <a
                    key={`${m.name}-${idx}`}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={m.name}
                    className="mx-8 sm:mx-11 inline-flex items-center gap-3 text-base sm:text-lg font-semibold text-slate-700 transition-opacity hover:opacity-75 shrink-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.logo}
                      alt={m.name}
                      className={
                        m.compact
                          ? "h-5 sm:h-[22px] w-auto object-contain"
                          : m.isWordmark
                            ? "h-7 sm:h-8 w-auto object-contain"
                            : "h-9 w-9 sm:h-10 sm:w-10 object-contain"
                      }
                    />
                    {!m.isWordmark && <span>{m.name}</span>}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <CoreSolutionsSection
          showTopNotch={false}
          headingClassName={OPSI3_SECTION_HEADING}
        />
        <QuickAccessSection />
        <HowItWorksSection
          opsi3Colors
          hideCardButtons
          headingClassName={OPSI3_SECTION_HEADING}
        />
        <div id="opsi3-calculator">
          <RateCalculator
            theme="light-brand"
            hideQuoteRequest
            keepCardNotch
            headingClassName={`${OPSI3_SECTION_HEADING} text-[var(--dark-main)] max-w-2xl mx-auto`}
          />
        </div>
        <FaqSection
          opsi3Button
          headingClassName={`${OPSI3_SECTION_HEADING} text-[var(--dark-main)]`}
        />
        <CtaSection />
      </main>
      <Footer hidePortalLinks logoVariant="opsi1" />
    </div>
  );
}
