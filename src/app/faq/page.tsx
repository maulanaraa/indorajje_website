import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { FaqListClient } from "@/components/FaqListClient";
import { SERVICES } from "@/data/indoraajjeData";

export const metadata: Metadata = {
  title: "Frequently Asked Questions — IndoRaajje",
  description:
    "Answers to common questions about shopping from Indonesia, Suite IDs, package consolidation, shipping tiers, rates, and tracking.",
};

export default function FaqPage() {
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
      className="min-h-screen flex flex-col bg-white text-[#070a0f]"
    >
      <Navbar logoVariant="opsi1" />

      {/* Half-Screen Blue Hero with Background Image + Overlay */}
      <section className="relative flex min-h-[46vh] items-end overflow-hidden bg-[#0068A8] pt-28 pb-14 text-[#f9f9ff]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={SERVICES[1].image}
          alt="IndoRaajje Customer Support & Logistics"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(45deg, rgba(0, 104, 168, 0.92) 0%, rgba(0, 130, 204, 0.76) 55%, rgba(2, 132, 199, 0.58) 100%)",
          }}
          className="absolute inset-0"
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 text-center sm:px-6">
          <div className="animate-hero-1 mb-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E01A35] to-[#fb7185] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm">
            <HelpCircle className="h-3.5 w-3.5 text-white" />
            Help Center
          </div>
          <h1 className="animate-hero-2 text-3xl font-medium tracking-tight text-white sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="animate-hero-3 mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#f9f9ff]/85 sm:text-base">
            Everything you need to know about shopping from Indonesia, warehouse suites,
            shipping rates, and live tracking.
          </p>
        </div>
      </section>

      {/* Light Mode FAQ Accordion */}
      <main data-theme="light" className="flex-1 bg-white text-[#070a0f]">
        <div className="max-w-[1040px] mx-auto px-6 md:px-12 pt-12 md:pt-16 pb-20 md:pb-24">
          <FaqListClient />

          <ScrollReveal delayMs={80}>
            <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#0068A8] to-[#0077BE] p-7 sm:p-8 text-center text-white shadow-lg sm:flex-row sm:text-left">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-white">
                  Still have questions?
                </h3>
                <p className="mt-1 text-sm text-white/80">
                  Reach out to our team or estimate your shipping rate right away.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/rates"
                  className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#0068A8]"
                >
                  Check Rates
                </Link>
                <a
                  href="https://wa.me/6281110008637"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button-primary rounded-full bg-[#E01A35] px-6 py-2.5 text-sm font-semibold text-white inline-flex items-center justify-center"
                >
                  <span>Contact Us</span>
                </a>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </main>

      <Footer hidePortalLinks variant="light" logoVariant="opsi1" />
    </div>
  );
}
