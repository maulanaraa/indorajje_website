import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SERVICES } from "@/data/indoraajjeData";

export const metadata: Metadata = {
  title: "Track Your Shipment",
  description:
    "Track your international air freight shipment from Indonesia to Maldives and worldwide in real time with IndoRaajje.",
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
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

      {/* Half-Screen Hero Image + Blue Overlay */}
      <section className="relative flex min-h-[46vh] w-full items-center bg-[#0068A8] pt-24 pb-20 text-[#f9f9ff] overflow-hidden">
        <img
          src={SERVICES[3].image}
          alt="IndoRaajje Air Freight"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0068A8]/85 via-[#0068A8]/70 to-[#0068A8]" />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">
          <p className="inline-block rounded-full bg-gradient-to-r from-[#E01A35] to-[#fb7185] px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm">
            Public Shipment Tracking
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-[-0.025em] text-[#f9f9ff] sm:text-5xl">
            Track Your Shipment Live
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#f9f9ff]/85">
            Track your air freight shipment from Indonesia to anywhere in the world in real time
            through IndoRaajje.
          </p>
        </div>
      </section>

      {/* Light Mode Content Area */}
      <div data-theme="light" className="relative z-20 flex-1 bg-white pb-20">
        <div className="-mt-12">{children}</div>
      </div>

      <Footer hidePortalLinks variant="light" logoVariant="opsi1" />
    </div>
  );
}
