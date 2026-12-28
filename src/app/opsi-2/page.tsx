"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Globe2,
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

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Shop or Request",
    desc: "Use your Suite ID at checkout or submit product links via Assisted Shopping.",
    icon: ShoppingBag,
    accent: "bg-[#0068A8] text-white",
  },
  {
    step: "02",
    title: "Warehouse Intake",
    desc: "We receive, weigh, photograph, and store your items free for 30 days.",
    icon: Warehouse,
    accent: "bg-[#E01A35] text-white",
  },
  {
    step: "03",
    title: "Consolidate & Pay",
    desc: "Combine multiple parcels into one box and settle your shipping invoice.",
    icon: PackageCheck,
    accent: "bg-[#0068A8] text-white",
  },
  {
    step: "04",
    title: "Air Delivery & Track",
    desc: "Dispatched via Express, Regular, Priority, or Redbox with live tracking.",
    icon: PlaneTakeoff,
    accent: "bg-[#E01A35] text-white",
  },
] as const;

const OPSI2_SECTION_HEADING =
  "text-[1.75rem] sm:text-[2.25rem] md:text-[2.5rem] font-medium leading-[115%] tracking-[-0.02em]";

export default function Opsi2GooritaStylePage() {
  const router = useRouter();
  const [trackingCode, setTrackingCode] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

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
        {/* 1. Modern Split Hero: Dot-Grid Copy Left + Clean 3D Visual & Bottom Live Tracking Right */}
        <section
          data-theme="light"
          className="relative overflow-hidden bg-white pt-[88px] pb-[72px] md:pb-[88px]"
        >
          <div className="relative mx-auto max-w-[1320px] px-6 md:px-12">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left: Subtle Dot-Grid + Editorial Headline + CTAs */}
              <div className="relative lg:col-span-6 flex flex-col justify-center space-y-6 py-8 lg:py-12">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 -z-10 opacity-45"
                  style={{
                    backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                    maskImage: "radial-gradient(ellipse at center, black 40%, transparent 75%)",
                    WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 75%)",
                  }}
                />

                <h1 className="animate-hero-1 text-4xl font-semibold tracking-tight text-[#070a0f] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                  Buy from Indonesia,
                  <br />
                  <span className="text-[#0068A8]">Delivered Worldwide</span>
                </h1>

                <div>
                  <span className="animate-hero-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 shadow-xs">
                    <Globe2 className="h-3.5 w-3.5 text-[#0068A8]" />
                    <span>Trusted Logistics · Indonesia Hub → 50+ Countries</span>
                  </span>
                </div>

                <p className="animate-hero-2 max-w-lg text-base leading-relaxed text-slate-600">
                  One Indonesia warehouse hub for assisted shopping, free 30-day consolidation, and
                  direct air delivery to Maldives, Singapore, Australia, and worldwide destinations.
                </p>

                <div className="animate-hero-3 flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/register"
                    className="button-primary inline-flex items-center gap-2 rounded-full bg-[#0068A8] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0068A8]/20 hover:bg-[#00558B]"
                  >
                    <span className="inline-flex items-center gap-2">
                      Get Free Suite ID
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                  <a
                    href="#opsi2-calculator"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-6 py-3 text-sm font-semibold text-[#070a0f] transition-colors hover:border-[#E01A35] hover:bg-white hover:text-[#E01A35]"
                  >
                    <span>Estimate Rate</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Right: Clean 3D Illustration Starting at 88px (Navbar Bottom) + Bottom White Live Tracking Card */}
              <div className="animate-hero-3 lg:col-span-6 flex">
                <div className="relative flex min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] w-full flex-col justify-end overflow-hidden rounded-3xl shadow-2xl ring-1 ring-slate-200/80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/hero-opsi2-3d.jpg"
                    alt="IndoRaajje Express 3D Air Freight & Parcel Hub"
                    className="absolute inset-0 h-full w-full object-cover object-[center_25%]"
                  />
                  {/* Bottom-only subtle gradient so the taller white Live Tracking card stands out */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-slate-950/60 via-slate-950/20 to-transparent"
                  />

                  {/* Bottom Live Tracking Card (original vertical stacked clean white style) */}
                  <form
                    onSubmit={handleTrack}
                    className="relative z-10 m-4 sm:m-5 rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 shadow-xl backdrop-blur-sm space-y-4"
                  >
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0068A8]">
                      <Search className="h-3.5 w-3.5" />
                      <span>Live Tracking</span>
                    </div>

                    <div>
                      <label
                        htmlFor="opsi2-tracking-input"
                        className="block text-xs font-semibold text-slate-600"
                      >
                        Tracking Number / Order Code
                      </label>
                      <input
                        id="opsi2-tracking-input"
                        type="text"
                        value={trackingCode}
                        onChange={(e) => setTrackingCode(e.target.value)}
                        placeholder="e.g. RB-98210 or IDRJ-260-001"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#070a0f] placeholder:text-slate-400 focus:border-[#0068A8] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="button-primary w-full rounded-full bg-[#E01A35] py-3 text-sm font-semibold text-white hover:bg-[#b8142b] cursor-pointer"
                    >
                      <span>Track Shipment Now</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 3-Row Marketplace Marquee Ticker with Left & Right White Fade Overlays */}
        <section data-theme="light" className="border-y border-slate-100 bg-white py-[80px] overflow-hidden">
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
                  {[...row.items, ...row.items].map((m, idx) => (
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

        {/* 3. How It Works (Connected 4-Step Flow) */}
        <section data-theme="light" className="bg-[#f7f9fc] py-[80px]">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12">
            <ScrollReveal className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E01A35]">Workflow</p>
              <h2 className={`mt-2 text-[#070a0f] ${OPSI2_SECTION_HEADING}`}>
                How IndoRaajje Express Works
              </h2>
            </ScrollReveal>

            <div className="relative">
              {/* Desktop horizontal connector */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-[#0068A8]/25 via-[#E01A35]/25 to-[#0068A8]/25"
              />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {HOW_IT_WORKS_STEPS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <ScrollReveal key={item.step} delayMs={idx * 70}>
                      <div className="group relative h-full rounded-2xl bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                        <div className="flex items-center justify-between">
                          <span
                            className={`relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold shadow-xs ${item.accent}`}
                          >
                            {item.step}
                          </span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-[#0068A8]/10 group-hover:text-[#0068A8]">
                            <Icon className="h-4 w-4" />
                          </span>
                        </div>
                        <h3 className="mt-5 text-base font-semibold text-[#070a0f]">{item.title}</h3>
                        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                          {item.desc}
                        </p>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive Rate Calculator */}
        <div id="opsi2-calculator" className="bg-white">
          <RateCalculator
            theme="light-brand"
            hideQuoteRequest
            keepCardNotch
            headingClassName={`${OPSI2_SECTION_HEADING} text-[var(--dark-main)] max-w-2xl mx-auto`}
          />
        </div>

        {/* 5. FAQ (Asymmetric Split + Interactive Accordion) + Brand Blue/Red CTA */}
        <section data-theme="light" className="border-t border-slate-100 bg-[#f7f9fc] py-[80px]">
          <div className="mx-auto max-w-[1320px] px-6 md:px-12 space-y-14">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <ScrollReveal className="lg:col-span-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8]">FAQS</p>
                <h2 className={`text-[#070a0f] ${OPSI2_SECTION_HEADING}`}>
                  Questions? Glad you asked
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 max-w-md">
                  Everything you need to know about our Indonesia warehouse suite, consolidation,
                  assisted shopping, and worldwide air freight.
                </p>
                <div className="pt-2">
                  <Link
                    href="/faq"
                    className="button-primary inline-flex items-center gap-2 rounded-full bg-[#E01A35] px-6 py-3 text-sm font-semibold text-white"
                  >
                    <span>View More FAQs</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </ScrollReveal>

              <div className="lg:col-span-7 space-y-3">
                {LANDING_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.number}
                      className="rounded-2xl bg-white p-5 sm:p-6 shadow-xs ring-1 ring-slate-200/70 transition-shadow hover:shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-4 text-left cursor-pointer"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                              isOpen ? "bg-[#0068A8] text-white" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div>
                            <span className="inline-block rounded-full bg-[#f0f0f0] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0068A8] mb-1.5">
                              {faq.category}
                            </span>
                            <h3 className="text-sm sm:text-base font-semibold text-[#070a0f]">
                              {faq.question}
                            </h3>
                          </div>
                        </div>
                        <ChevronDown
                          className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#0068A8]" : ""
                          }`}
                        />
                      </button>

                      <div
                        className={`grid transition-all duration-200 ease-out ${
                          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="pt-3 pl-9 text-sm leading-relaxed text-slate-600">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <ScrollReveal delayMs={80}>
              <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#00558B] via-[#0068A8] to-[#0077BE] p-8 sm:p-10 text-white shadow-lg sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
                    Ready to ship from Indonesia?
                  </h2>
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
