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
    <div className="min-h-screen flex flex-col bg-[#f9f9ff] text-[var(--dark-main)]">
      <Navbar />

      {/* Half-Screen Hero Image + Dark Overlay */}
      <section className="relative flex min-h-[46vh] w-full items-center bg-[var(--dark-main)] pt-24 pb-20 text-[#f9f9ff] overflow-hidden">
        <img
          src={SERVICES[3].image}
          alt="IndoRaajje Air Freight"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--dark-main)]/80 via-[var(--dark-main)]/60 to-[var(--dark-main)]" />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-accent)]">
            Public Shipment Tracking
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-[#f9f9ff] sm:text-5xl">
            Track Your Shipment Live
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#f9f9ff]/75">
            Track your air freight shipment from Indonesia to anywhere in the world in real time
            through IndoRaajje.
          </p>
        </div>
      </section>

      {/* Light Mode Content Area */}
      <div data-theme="light" className="relative z-20 flex-1 bg-[#f9f9ff] pb-20">
        <div className="-mt-12">{children}</div>
      </div>

      <Footer />
    </div>
  );
}
