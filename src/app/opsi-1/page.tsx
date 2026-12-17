"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calculator,
  Search,
} from "lucide-react";
import CoreSolutionsSection from "@/components/CoreSolutionsSection";
import FaqSection from "@/components/FaqSection";
import {
  LandingOptionFooter,
  LandingOptionHeader,
  OFFICIAL_MARKETPLACES,
} from "@/components/LandingOptionShell";
import { RateCalculator } from "@/components/RateCalculator";

const SECTION_HEADING_CLASS =
  "text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-slate-900";

const BRAND_PARTNERS = [
  {
    name: "RedBox Indonesia & Maldives",
    role: "Official Scheduled Air Cargo Partner",
    logo: "/logos/redbox.svg",
    url: "https://www.redboxindonesia.com/",
  },
  {
    name: "ShopMe Maldives",
    role: "Official Assisted Shopping & Fulfillment Partner",
    logo: "/logos/shopme.png",
    url: "https://shopme.mv/",
  },
] as const;

export default function Opsi1DhlStylePage() {
  const router = useRouter();
  const [trackingCode, setTrackingCode] = useState("");

  function handleTrack(e: FormEvent) {
    e.preventDefault();
    const code = trackingCode.trim();
    router.push(code ? `/track/${encodeURIComponent(code)}` : "/track");
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <LandingOptionHeader activeOption="opsi-1" />

      <main className="flex-1">
        {/* 1. Full-Viewport Hero: Clean White Top + Centered Copy/Track + Scaled Full Cargo Plane Below */}
        <section className="relative flex min-h-[calc(100svh-97px)] flex-col justify-between overflow-hidden bg-white text-slate-900">
          <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 md:px-12 pt-14 sm:pt-16 md:pt-20 pb-4 text-center">
            <div className="mx-auto max-w-3xl">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
                Track Your Shipment &amp;{" "}
                <span className="text-[#E01A35]">Ship from Indonesia</span>
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 sm:text-lg leading-relaxed">
                Fast, transparent air freight and assisted shopping from any Indonesian marketplace
                directly to Maldives and worldwide destinations.
              </p>

              {/* Centered Track Input + Check Rates Button (All Rounded, No Borders) */}
              <div className="mx-auto mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-stretch">
                <form
                  onSubmit={handleTrack}
                  className="flex flex-1 items-center rounded-full bg-white p-1.5 shadow-lg"
                >
                  <Search className="ml-3.5 h-4 w-4 shrink-0 text-[#0068A8]" />
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="Enter your tracking number (e.g. RB-98101)"
                    className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="button-brand-red px-6 py-2.5 text-sm font-bold cursor-pointer shrink-0"
                  >
                    <span>Track</span>
                  </button>
                </form>

                <Link
                  href="/rates"
                  className="button-brand-blue inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-bold shadow-sm shrink-0"
                >
                  <Calculator className="h-4 w-4" />
                  <span>Check Rates</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Full-Wide Cargo Plane Image Below Content (Pure White Sky + Full Plane & Runway) */}
          <div className="relative mt-2 sm:-mt-16 md:-mt-28 lg:-mt-32 w-full pointer-events-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-cargo-plane.png"
              alt="Pesawat Kargo IndoRaajje Express di Landasan"
              className="block w-full h-auto"
            />
          </div>
        </section>

        {/* 2. Official Indonesian Marketplaces — Right-to-Left Borderless Clickable Ticker */}
        <section className="bg-white py-[100px] overflow-hidden">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12 mb-12 sm:mb-14">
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
        </section>

        {/* 3. How It Works — Asymmetric Bento Grid (3-Col, High-Contrast Cards, Rounded-3xl, Uniform H2) */}
        <section className="bg-[#EEF3F8] py-[100px]">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            {/* Split 2-Column Header */}
            <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8] mb-3">
                  How It Works
                </p>
                <h2 className={SECTION_HEADING_CLASS}>
                  From Indonesian Stores to Your Doorstep in 4 Steps
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-slate-600">
                IndoRaajje handles purchasing, warehouse inspection, consolidation, and worldwide air
                cargo in one connected workflow.
              </p>
            </div>

            {/* Asymmetric 3-Column Bento Grid */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {/* Card 01 (Top-Left) */}
              <div className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-md">
                <div className="p-7 pb-4">
                  <span className="text-xs font-bold tracking-wider text-[#0068A8]">01</span>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    Create Suite or Submit Link
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Get your free Indonesian warehouse <strong className="text-slate-800">Suite ID</strong>,
                    or share Shopee &amp; Tokopedia product links for assisted shopping.
                  </p>
                </div>
                <div className="mx-6 mb-6 h-56 overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/services/assisted-shopping.jpg"
                    alt="Create Suite or Submit Link"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Card 02 (Top-Middle) */}
              <div className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-md">
                <div className="p-7 pb-4">
                  <span className="text-xs font-bold tracking-wider text-[#E01A35]">02</span>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    Receive &amp; Inspect at Hub
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Every parcel arrives at our Tangerang hub, gets photo-logged, and enjoys{" "}
                    <strong className="text-slate-800">30 days free storage</strong>.
                  </p>
                </div>
                <div className="mx-6 mb-6 h-56 overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/services/self-shopping-suite.jpg"
                    alt="Receive and Inspect at Hub"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Card 03 (Right Tall Card spanning 2 rows) */}
              <div className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-md lg:row-span-2">
                <div className="p-7 pb-4">
                  <span className="text-xs font-bold tracking-wider text-[#0068A8]">03</span>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    Consolidate &amp; Track Live
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Combine multiple orders into one box, clear customs smoothly, and{" "}
                    <strong className="text-slate-800">track every milestone live</strong> until
                    doorstep delivery.
                  </p>
                </div>
                <div className="mx-6 mb-6 flex-1 min-h-[300px] overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/services/real-time-tracking.jpg"
                    alt="Consolidate and Track Live"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Card 04 (Bottom-Left Wide Card spanning 2 cols) */}
              <div className="relative grid grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-md md:grid-cols-12 lg:col-span-2">
                <div className="relative z-10 flex flex-col justify-center p-7 md:col-span-6">
                  <span className="text-xs font-bold tracking-wider text-[#E01A35]">04</span>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    Transparent IDR Rates &amp; Delivery
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Pick <strong className="text-slate-800">Express (1–6d)</strong>,{" "}
                    <strong className="text-slate-800">Reguler (5–10d)</strong>, or{" "}
                    <strong className="text-slate-800">Redbox Batch</strong> with zero hidden fees.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      href="/rates"
                      className="button-brand-blue px-5 py-2.5 text-xs font-bold"
                    >
                      <span>Check Rates</span>
                    </Link>
                    <Link
                      href="/register"
                      className="button-brand-red px-5 py-2.5 text-xs font-bold"
                    >
                      <span>Sign Up Free</span>
                    </Link>
                  </div>
                </div>

                <div className="mx-6 mb-6 min-h-[220px] md:m-6 md:ml-0 md:col-span-6 overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/services/worldwide-air-freight.jpg"
                    alt="Transparent IDR Rates and Delivery"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Original Cargo / Core Solutions Layout (Sticky Scroll Preview + Uniform H2) */}
        <CoreSolutionsSection
          theme="light-brand"
          showNotches={false}
          headingClassName={SECTION_HEADING_CLASS}
        />

        {/* 4. Interactive Rate Calculator (Blue & Red Light Brand Theme + Uniform H2) */}
        <RateCalculator theme="light-brand" headingClassName={SECTION_HEADING_CLASS} />

        {/* 5. Official Brand Partner Section (RedBox & ShopMe) */}
        <section className="bg-white py-[100px]">
          <div className="mx-auto max-w-[1160px] px-6 md:px-12">
            <div className="text-center mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E01A35] mb-3">
                Official Brand Partners
              </p>
              <h2 className={SECTION_HEADING_CLASS}>
                Trusted Cross-Border Logistics Partners
              </h2>
            </div>

            <div className="mx-auto grid max-w-[740px] grid-cols-1 gap-5 sm:grid-cols-2">
              {BRAND_PARTNERS.map((partner) => (
                <a
                  key={partner.name}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center justify-center rounded-3xl bg-[#F8FAFC] p-7 sm:p-8 text-center transition hover:bg-white hover:shadow-md"
                >
                  <div className="flex h-20 items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-5 text-base font-bold text-slate-900">{partner.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{partner.role}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Original FAQ Layout (2-Column Numbered Rows + Blue/Red Theme + Uniform H2) */}
        <FaqSection
          theme="light-brand"
          showBottomNotch={false}
          headingClassName={SECTION_HEADING_CLASS}
        />
      </main>

      <LandingOptionFooter />
    </div>
  );
}
