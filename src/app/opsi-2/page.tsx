"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calculator,
  ExternalLink,
  PackageCheck,
  PlaneTakeoff,
  Search,
  ShoppingBag,
  Warehouse,
} from "lucide-react";
import {
  LandingOptionFooter,
  LandingOptionHeader,
  OFFICIAL_MARKETPLACES,
} from "@/components/LandingOptionShell";
import { RateCalculator } from "@/components/RateCalculator";
import { calculateOfficialRate, OFFICIAL_COUNTRIES } from "@/lib/calculate-rate";
import { LANDING_FAQS } from "@/data/faqData";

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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <LandingOptionHeader activeOption="opsi-2" />

      <main className="flex-1">
        {/* 1. Goorita-Style Split Hero: Value Prop Left + 2-Tab Interactive Track/Rate Card Right */}
        <section className="border-b border-slate-200 bg-white pt-12 pb-14 md:pt-16 md:pb-20">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#0068A8]/10 px-3.5 py-1 text-xs font-bold text-[#0068A8]">
                  <span className="h-2 w-2 rounded-full bg-[#E01A35]" />
                  Cross-Border Indonesia Shipping Platform
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.08]">
                  Buy from Indonesia,{" "}
                  <span className="text-[#0068A8]">Delivered Worldwide</span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600">
                  One Indonesia warehouse hub for assisted shopping, free 30-day consolidation, and
                  direct air delivery to Maldives, Singapore, Australia, and 50+ countries.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/rates"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E01A35] px-6 py-3 text-sm font-bold text-white hover:bg-[#c5142d]"
                  >
                    Check Rates
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/track"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#0068A8] bg-white px-6 py-3 text-sm font-bold text-[#0068A8] hover:bg-[#0068A8]/5"
                  >
                    Track a Shipment
                  </Link>
                </div>
              </div>

              {/* Right: Dual-Tab Interactive Card (Track Package | Quick Estimate) */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setHeroTab("track")}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition cursor-pointer ${
                        heroTab === "track"
                          ? "bg-[#0068A8] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Search className="h-3.5 w-3.5" />
                      Track Package
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroTab("rate")}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition cursor-pointer ${
                        heroTab === "rate"
                          ? "bg-[#E01A35] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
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
                          placeholder="e.g. RB-98101 or IDRJ-260-001"
                          className="mt-1.5 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-[#0068A8] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#E01A35] py-3 text-sm font-bold text-white hover:bg-[#c5142d] cursor-pointer"
                      >
                        Track Shipment Now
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
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#0068A8] focus:outline-none"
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
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#0068A8] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F4F8FB] p-4 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-slate-500">Estimated Shipping Price</p>
                          <p className="text-xl font-extrabold text-[#0068A8] tabular-nums">
                            {quickQuote.available
                              ? `Rp ${quickQuote.idr.toLocaleString("id-ID")}`
                              : "Contact Support"}
                          </p>
                        </div>
                        <Link
                          href="/rates"
                          className="rounded-md bg-[#0068A8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#00558a]"
                        >
                          Full Calculator
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Clickable Marketplace Directory */}
        <section className="border-b border-slate-200 bg-[#F8FAFC] py-10">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <p className="text-center text-xs font-bold uppercase tracking-wider text-[#0068A8] mb-5">
              Click Any Indonesian Store to Start Shopping
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {OFFICIAL_MARKETPLACES.map((m) => (
                <a
                  key={m.name}
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-[#E01A35] hover:text-[#E01A35]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.logo} alt={m.name} width={22} height={22} className="h-5 w-5 object-contain" />
                  <span>{m.name}</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 3. How It Works (4 Clean Steps) */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E01A35]">Workflow</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                How IndoRaajje Express Works
              </h2>
            </div>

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
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#E01A35]">STEP {item.step}</span>
                      <Icon className="h-5 w-5 text-[#0068A8]" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Interactive Rate Calculator */}
        <RateCalculator />

        {/* 5. FAQ + Brand Blue/Red CTA */}
        <section className="border-t border-slate-200 bg-[#F8FAFC] py-16">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12 space-y-12">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {LANDING_FAQS.map((faq) => (
                <div key={faq.number} className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-900">{faq.question}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0068A8] p-8 text-white sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold">Ready to ship from Indonesia?</h2>
                <p className="mt-1 text-sm text-white/85">
                  Register your free Indonesia warehouse suite in less than 1 minute.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/register"
                  className="rounded-lg bg-[#E01A35] px-5 py-3 text-sm font-bold text-white hover:bg-[#c5142d]"
                >
                  Get Free Suite ID
                </Link>
                <Link
                  href="/rates"
                  className="rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
                >
                  Check Rates
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingOptionFooter />
    </div>
  );
}
