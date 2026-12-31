import type { Metadata } from "next";
import { PlaneTakeoff } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { RateCalculator } from "@/components/RateCalculator";
import { SERVICES } from "@/data/indoraajjeData";

export const metadata: Metadata = {
  title: "Shipping Rate Calculator — IndoRaajje",
  description:
    "Estimate international air freight shipping rates from Indonesia based on actual or volumetric weight.",
};

export default function RatesPage() {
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
          src={SERVICES[2].image}
          alt="IndoRaajje Air Freight Logistics"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0068A8]/85 via-[#0068A8]/70 to-[#0068A8]"
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E01A35] to-[#fb7185] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm">
            <PlaneTakeoff className="h-3.5 w-3.5 text-white" />
            Shipping Rate Estimator
          </div>
          <h1 className="text-3xl font-medium tracking-tight sm:text-5xl">
            Check Shipping Rates
          </h1>
        </div>
      </section>

      {/* Light Mode Content Area */}
      <main data-theme="light" className="flex-1 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-6 md:px-12">
          <RateCalculator
            embedded
            showSectionHeader={false}
            theme="light-brand"
            hideQuoteRequest
            keepCardNotch
          />

          <p className="mt-10 text-center text-xs text-slate-500">
            * Estimated rates shown are for simulation purposes (Volumetric: L&times;W&times;H / 6000). Contact
            our team for formal commercial quotations or bulk shipments.
          </p>
        </div>
      </main>

      <Footer hidePortalLinks variant="light" logoVariant="opsi1" />
    </div>
  );
}
