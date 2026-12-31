import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SERVICES } from "@/data/indoraajjeData";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div
      style={
        {
          "--brand-accent": "#E01A35",
          "--brand-accent-hover": "#b8142b",
          "--dark-main": "#070a0f",
          "--accent-red": "#E01A35",
        } as React.CSSProperties
      }
      className="flex min-h-screen flex-col bg-[#0068A8] text-[#f9f9ff]"
    >
      <Navbar logoVariant="opsi1" />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 pt-28 pb-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={SERVICES[0].image}
          alt="IndoRaajje Air Freight Logistics"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0068A8]/90 via-[#0077BE]/80 to-[#0068A8]"
        />

        <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#E01A35] to-[#fb7185] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white shadow-sm">
            Error 404
          </p>

          <h1 className="mt-6 text-4xl font-medium tracking-[-0.03em] text-[#f9f9ff] sm:text-6xl">
            Page not found.
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#f9f9ff]/85 sm:text-base">
            The page you&apos;re looking for may have moved or the URL might be incorrect. Return
            to the IndoRaajje homepage or track an active shipment.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#E01A35] px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#b8142b]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <Link
              href="/track"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-[#f9f9ff] backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <Search className="h-4 w-4 text-white" />
              Track Shipment
            </Link>
          </div>
        </div>
      </main>

      <div className="bg-gradient-to-b from-[#0077BE] to-[#0082CC]">
        <Footer hidePortalLinks logoVariant="opsi1" />
      </div>
    </div>
  );
}
