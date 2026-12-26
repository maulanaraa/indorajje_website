"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  PackageCheck,
  PlaneTakeoff,
  Search,
  ShoppingBag,
  Warehouse,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { RateCalculator } from "@/components/RateCalculator";
import { calculateOfficialRate, OFFICIAL_COUNTRIES } from "@/lib/calculate-rate";
import { LANDING_FAQS } from "@/data/faqData";
import { OFFICIAL_MARKETPLACES, type MarketplaceItem } from "@/data/indoraajjeData";

const MARKETPLACE_ROWS: Array<{
  items: MarketplaceItem[];
  duration: string;
  reverse?: boolean;
}> = [
  { items: OFFICIAL_MARKETPLACES.slice(0, 5), duration: "68s", reverse: false },
  { items: OFFICIAL_MARKETPLACES.slice(5, 10), duration: "76s", reverse: true },
  { items: OFFICIAL_MARKETPLACES.slice(10, 16), duration: "72s", reverse: false },
];

const OPSI2_SECTION_HEADING =
  "text-[1.75rem] sm:text-[2.25rem] md:text-[2.5rem] font-medium leading-[115%] tracking-[-0.02em]";

export default function Opsi2GooritaStylePage() {
  const router = useRouter();
  const [heroTab, setHeroTab] = useState<"track" | "rate">("track");
  const [trackingCode, setTrackingCode] = useState("");
  const [quickCountry, setQuickCountry] = useState("MV");
  const [quickWeight, setQuickWeight] = useState("2");

  const quickQuote = calculateOfficialRate({
    countryCode: quickCountry,
    courier: quickCountry === "MV" ? "REDBOX" : "DHL",
    weightKg: Math.max(0.5, Number(quickWeight) || 1),
  });

  function handleTrack(e: FormEvent) {
    e.preventDefault();
    const code = trackingCode.trim();
    router.push(code ? `/track/${encodeURIComponent(code)}` : "/track");
  }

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

      <main className="flex-1">
        {/* 1. Split Hero: Value Prop Left + 2-Tab Interactive Track/Rate Card Right */}
        <section
          data-theme="light"
          className="border-b border-slate-200 bg-white pt-[140px] pb-[80px]"
        >
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <h1 className="animate-hero-1 text-3xl font-medium tracking-tight text-[#070a0f] sm:text-5xl lg:leading-[1.08]">
                  Buy from Indonesia,{" "}
                  <span className="text-[#0068A8]">Delivered Worldwide</span>
                </h1>
                <p className="animate-hero-2 max-w-xl text-base leading-relaxed text-slate-600">
                  One Indonesia warehouse hub for assisted shopping, free 30-day consolidation, and
                  direct air delivery to Maldives, Singapore, Australia, and 50+ countries.
                </p>

                <div className="animate-hero-3 flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/register"
                    className="button-primary inline-flex items-center gap-2 rounded-full bg-[#E01A35] px-6 py-3 text-sm font-semibold text-white"
                  >
                    <span className="inline-flex items-center gap-2">
                      Get Free Suite ID
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                  <a
                    href="#opsi2-calculator"
                    className="inline-flex items-center gap-2 rounded-full border border-[#0068A8] bg-white px-6 py-3 text-sm font-semibold text-[#0068A8] transition-colors hover:bg-[#0068A8]/5"
                  >
                    Estimate Shipping Rate
                  </a>
                </div>
              </div>

              {/* Right: Dual-Tab Interactive Card (Track Package | Quick Estimate) */}
              <div className="animate-hero-3 lg:col-span-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f0f0f0] p-1">
                    <button
                      type="button"
                      onClick={() => setHeroTab("track")}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        heroTab === "track"
                          ? "bg-[#0068A8] text-white shadow-xs"
                          : "text-slate-600 hover:text-[#070a0f]"
                      }`}
                    >
                      <Search className="h-3.5 w-3.5" />
                      Track Package
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroTab("rate")}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        heroTab === "rate"
                          ? "bg-[#E01A35] text-white shadow-xs"
                          : "text-slate-600 hover:text-[#070a0f]"
                      }`}
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      Quick Estimate
                    </button>
                  </div>

                  {heroTab === "track" ? (
                    <form onSubmit={handleTrack} className="mt-5 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600">
                          Tracking Number / Order Code
                        </label>
                        <input
                          type="text"
                          value={trackingCode}
                          onChange={(e) => setTrackingCode(e.target.value)}
                          placeholder="e.g. RB-98210 or IDRJ-260-001"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-[#070a0f] focus:border-[#0068A8] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="button-primary w-full rounded-full bg-[#E01A35] py-3 text-sm font-semibold text-white cursor-pointer"
                      >
                        <span>Track Shipment Now</span>
                      </button>
                    </form>
                  ) : (
                    <div className="mt-5 space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600">
                            Destination
                          </label>
                          <select
                            value={quickCountry}
                            onChange={(e) => setQuickCountry(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#070a0f] focus:border-[#0068A8] focus:outline-none"
                          >
                            {OFFICIAL_COUNTRIES.slice(0, 12).map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.name} ({c.code})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600">
                            Weight (kg)
                          </label>
                          <input
                            type="number"
                            min={0.5}
                            step={0.5}
                            value={quickWeight}
                            onChange={(e) => setQuickWeight(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#070a0f] focus:border-[#0068A8] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#f0f0f0] p-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs text-slate-500">Estimated Shipping Price</p>
                          <p className="text-xl font-extrabold text-[#0068A8] tabular-nums">
                            {quickQuote.available
                              ? `Rp ${quickQuote.idr.toLocaleString("id-ID")}`
                              : "Contact Support"}
                          </p>
                        </div>
                        <a
                          href="#opsi2-calculator"
                          className="rounded-full bg-[#0068A8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#005488]"
                        >
                          Full Calculator
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 3-Row Marketplace Marquee Ticker with Left & Right White Fade Overlays */}
        <section data-theme="light" className="border-b border-slate-200 bg-white py-[80px] overflow-hidden">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12 mb-10">
            <p className="text-center text-xs font-bold uppercase tracking-wider text-[#0068A8]">
              Shop Directly from Official Indonesian Marketplaces
            </p>
          </div>

          <div className="relative mx-auto max-w-[1320px] space-y-10 sm:space-y-12 overflow-hidden">
            {/* Left & Right White Gradient Overlays */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-white via-white/85 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-white via-white/85 to-transparent"
            />

            {MARKETPLACE_ROWS.map((row, rowIdx) => (
              <div key={rowIdx} className="relative w-full overflow-hidden py-1">
                <div
                  className="animate-marquee items-center"
                  style={{
                    animationDuration: row.duration,
                    animationDirection: row.reverse ? "reverse" : "normal",
                  }}
                >
                  {[...row.items, ...row.items, ...row.items, ...row.items].map((m, idx) => (
                    <a
                      key={`${rowIdx}-${m.name}-${idx}`}
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={m.name}
                      className="mx-10 sm:mx-14 inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-slate-700 transition-opacity hover:opacity-75 shrink-0"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.logo}
                        alt={m.name}
                        className={
                          m.compact
                            ? "h-3.5 sm:h-4 w-auto object-contain"
                            : m.isWordmark
                              ? "h-5 sm:h-6 w-auto object-contain"
                              : "h-6 w-6 sm:h-7 sm:w-7 object-contain"
                        }
                      />
                      {!m.isWordmark && <span>{m.name}</span>}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. How It Works (4 Clean Steps) */}
        <section data-theme="light" className="bg-[#f0f0f0] py-[80px]">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <ScrollReveal className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E01A35]">Workflow</p>
              <h2 className={`mt-2 text-[#070a0f] ${OPSI2_SECTION_HEADING}`}>
                How IndoRaajje Express Works
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Shop or Request",
                  desc: "Use your Suite ID at checkout or submit product links via Assisted Shopping.",
                  icon: ShoppingBag,
                },
                {
                  step: "02",
                  title: "Warehouse Intake",
                  desc: "We receive, weigh, photograph, and store your items free for 30 days.",
                  icon: Warehouse,
                },
                {
                  step: "03",
                  title: "Consolidate & Pay",
                  desc: "Combine multiple parcels into one box and settle your shipping invoice.",
                  icon: PackageCheck,
                },
                {
                  step: "04",
                  title: "Air Delivery & Track",
                  desc: "Dispatched via Express, Reguler, or Redbox with live milestone tracking.",
                  icon: PlaneTakeoff,
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal key={item.step} delayMs={idx * 70}>
                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#E01A35]">STEP {item.step}</span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0f0f0] text-[#0068A8]">
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#070a0f]">{item.title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Interactive Rate Calculator (Blue/Red Brand Theme matching Opsi 3) */}
        <div id="opsi2-calculator" className="bg-white">
          <RateCalculator
            theme="light-brand"
            hideQuoteRequest
            keepCardNotch
            headingClassName={`${OPSI2_SECTION_HEADING} text-[var(--dark-main)] max-w-2xl mx-auto`}
          />
        </div>

        {/* 5. FAQ + Brand Blue/Red CTA */}
        <section data-theme="light" className="border-t border-slate-200 bg-[#f0f0f0] py-[80px]">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12 space-y-14">
            <ScrollReveal className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8]">FAQS</p>
              <h2 className={`mt-2 text-[#070a0f] ${OPSI2_SECTION_HEADING}`}>
                Questions? Glad you asked
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {LANDING_FAQS.map((faq, idx) => (
                <ScrollReveal key={faq.number} delayMs={idx * 60}>
                  <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0068A8] text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="rounded-full bg-[#f0f0f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#0068A8]">
                        {faq.category}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#070a0f]">{faq.question}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>

            <div className="text-center">
              <Link
                href="/faq"
                className="button-primary inline-flex items-center justify-center rounded-full bg-[#E01A35] px-7 py-3 text-sm font-semibold text-white"
              >
                <span>View More FAQs</span>
              </Link>
            </div>

            <ScrollReveal delayMs={80}>
              <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#00558B] via-[#0068A8] to-[#0077BE] p-8 sm:p-10 text-white shadow-lg sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">Ready to ship from Indonesia?</h2>
                  <p className="mt-1 text-sm text-white/85">
                    Register your free Indonesia warehouse suite in less than 1 minute.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <Link
                    href="/register"
                    className="button-primary rounded-full bg-[#E01A35] px-6 py-3 text-sm font-semibold text-white inline-flex items-center justify-center"
                  >
                    <span>Get Free Suite ID</span>
                  </Link>
                  <Link
                    href="/rates"
                    className="rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#0068A8]"
                  >
                    Check Rates
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer hidePortalLinks variant="light" logoVariant="opsi1" />
    </div>
  );
}
