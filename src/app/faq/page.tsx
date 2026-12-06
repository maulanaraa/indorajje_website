import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { ALL_FAQS } from "@/data/faqData";
import { SERVICES } from "@/data/indoraajjeData";

export const metadata: Metadata = {
  title: "Frequently Asked Questions — IndoRaajje",
  description:
    "Answers to common questions about shopping from Indonesia, Suite IDs, package consolidation, shipping tiers, rates, and tracking.",
};

export default function FaqPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f0f0f0] text-[var(--dark-main)]">
      <Navbar />

      {/* Half-Screen Dark Hero with Background Image + Overlay */}
      <section className="relative flex min-h-[46vh] items-end overflow-hidden bg-[var(--dark-main)] pt-28 pb-14 text-[#f9f9ff]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={SERVICES[1].image}
          alt="IndoRaajje Customer Support & Logistics"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[var(--dark-main)]/75 via-[var(--dark-main)]/70 to-[var(--dark-main)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-[#f9f9ff] backdrop-blur-md">
            <HelpCircle className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            Help Center
          </div>
          <h1 className="text-3xl font-medium tracking-tight sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#f9f9ff]/75 sm:text-base">
            Everything you need to know about shopping from Indonesia, warehouse suites,
            shipping rates, and live tracking.
          </p>
        </div>
      </section>

      {/* Light Mode FAQ List matching Landing Page FaqSection */}
      <main data-theme="light" className="flex-1 bg-[#f0f0f0] text-[var(--dark-main)]">
        <div className="max-w-[1160px] mx-auto px-6 md:px-12 pt-14 md:pt-20 pb-20 md:pb-28">
          <div className="divide-y divide-[var(--dark-main)]/15">
            {ALL_FAQS.map((item, idx) => (
              <ScrollReveal key={item.number} delayMs={Math.min(idx * 40, 240)}>
                <div className="group py-8 md:py-10 flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-12">
                  {/* Left: Circular Number Badge + Question */}
                  <div className="flex items-start gap-5 md:w-[420px] shrink-0">
                    <span className="w-10 h-10 rounded-full bg-[#c3c3c3] group-hover:bg-[var(--brand-accent)] text-[#f9f9ff] text-base font-medium tabular-nums flex items-center justify-center shrink-0 transition-colors duration-300">
                      {item.number}
                    </span>
                    <h2 className="text-xl font-semibold leading-[125%] tracking-[-0.015em] text-[var(--dark-main)] pt-1.5">
                      {item.question}
                    </h2>
                  </div>

                  {/* Right: Answer */}
                  <p className="text-base leading-[155%] text-[var(--dark-main)]/80 md:max-w-[580px] w-full md:pt-1.5">
                    {item.answer}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--dark-main)]/15 bg-white p-6 text-center sm:flex-row sm:text-left">
            <div>
              <h3 className="text-base font-semibold text-[var(--dark-main)]">
                Still have questions?
              </h3>
              <p className="mt-1 text-sm text-[var(--dark-main)]/70">
                Reach out to our team or estimate your shipping rate right away.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/rates"
                className="rounded-full border border-[var(--dark-main)]/20 px-5 py-2.5 text-sm font-medium text-[var(--dark-main)] hover:border-[var(--brand-accent)]"
              >
                Check Rates
              </Link>
              <Link
                href="/contact"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-medium text-white"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
