import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SERVICES } from "@/data/indoraajjeData";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--dark-main)] text-[#f9f9ff]">
      <Navbar />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 pt-28 pb-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={SERVICES[0].image}
          alt="IndoRaajje Air Freight Logistics"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[var(--dark-main)]/80 via-[var(--dark-main)]/75 to-[var(--dark-main)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent)]">
            Error 404
          </p>

          <h1 className="mt-6 text-4xl font-medium tracking-[-0.03em] text-[#f9f9ff] sm:text-6xl">
            Page not found.
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#f9f9ff]/70 sm:text-base">
            The page you&apos;re looking for may have moved or the URL might be incorrect. Return
            to the IndoRaajje homepage or track an active shipment.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--brand-accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#239456]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>

            <Link
              href="/track"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-[#f9f9ff] transition-colors hover:border-[var(--brand-accent)]/60 hover:bg-white/10"
            >
              <Search className="h-4 w-4 text-[var(--brand-accent)]" />
              Track Shipment
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
