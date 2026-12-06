import type { Metadata } from "next";
import { PlaneTakeoff } from "lucide-react";
import Navbar from "@/components/Navbar";
import { RateCalculator } from "@/components/RateCalculator";
import { SERVICES } from "@/data/indoraajjeData";

export const metadata: Metadata = {
  title: "Shipping Rate Calculator — IndoRaajje",
  description:
    "Estimate international air freight shipping rates from Indonesia based on actual or volumetric weight.",
};

export default function RatesPage() {
  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[var(--dark-main)]">
      <Navbar />
      {/* Half-Screen Dark Hero with Background Image + Overlay */}
      <section className="relative flex min-h-[46vh] items-end overflow-hidden bg-[var(--dark-main)] pt-28 pb-14 text-[#f9f9ff]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={SERVICES[2].image}
          alt="IndoRaajje Air Freight Logistics"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[var(--dark-main)]/75 via-[var(--dark-main)]/70 to-[var(--dark-main)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-[#f9f9ff] backdrop-blur-md">
            <PlaneTakeoff className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            Shipping Rate Estimator
          </div>
          <h1 className="text-3xl font-medium tracking-tight sm:text-5xl">
            Check Shipping Rates
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#f9f9ff]/75 sm:text-base">
            Estimate your international air freight cost from Indonesia to worldwide destinations
            across Express (1-6 days), Reguler (5-10 days), and Redbox.
          </p>
        </div>
      </section>

      {/* Light Mode Content Area */}
      <main data-theme="light" className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-6 md:px-12">
          <RateCalculator embedded showSectionHeader={false} />

          <p className="mt-10 text-center text-xs text-slate-500">
            * Estimated rates shown are for simulation purposes (Volumetric: L×W×H / 5000). Contact
            our team for formal commercial quotations or bulk shipments.
          </p>
        </div>
      </main>
    </div>
  );
}
