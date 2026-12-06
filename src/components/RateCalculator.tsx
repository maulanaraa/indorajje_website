"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { CURRENCY_RATES } from "@/data/mock-rates";
import {
  calculateOfficialRate,
  OFFICIAL_COUNTRIES,
  PackageType,
  RateQuoteResult,
  roundHalfKg,
} from "@/lib/calculate-rate";
import { CourierCode, SERVICE_TIER_LABELS } from "@/types/logistics";
import { CurrencyFlag } from "@/components/CurrencyFlag";

const COURIERS: { code: CourierCode; label: string }[] = [
  { code: "DHL", label: SERVICE_TIER_LABELS.DHL },
  { code: "EMS", label: SERVICE_TIER_LABELS.EMS },
  { code: "REDBOX", label: SERVICE_TIER_LABELS.REDBOX },
];

export function RateCalculator({
  embedded = false,
  showSectionHeader = true,
}: {
  embedded?: boolean;
  showSectionHeader?: boolean;
}) {
  const [countryCode, setCountryCode] = useState("MV");
  const [selectedCourier, setSelectedCourier] = useState<CourierCode>("DHL");
  const [packageType, setPackageType] = useState<PackageType>("PACKAGE");
  const [actualKg, setActualKg] = useState("2");
  const [lengthCm, setLengthCm] = useState("30");
  const [widthCm, setWidthCm] = useState("20");
  const [heightCm, setHeightCm] = useState("15");
  const [quoteEmail, setQuoteEmail] = useState("");
  const [quoteSent, setQuoteSent] = useState(false);
  const [dbRates, setDbRates] = useState<
    Array<{
      countryCode: string;
      courier: CourierCode;
      packageType: string;
      weightKg: number;
      priceIdr: number;
      addOnHalfKgIdr?: number;
      etaDays: string;
    }>
  >([]);
  const [currencyRates, setCurrencyRates] = useState<{ IDR: number; MVR: number }>({
    IDR: CURRENCY_RATES.IDR,
    MVR: CURRENCY_RATES.MVR,
  });

  useEffect(() => {
    apiFetch<{ idrPerUsd?: number; mvrPerUsd?: number }>("/currencies", { auth: false })
      .then((res) => {
        if (res.idrPerUsd && res.mvrPerUsd) {
          setCurrencyRates({ IDR: res.idrPerUsd, MVR: res.mvrPerUsd });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<{ rates: typeof dbRates }>(`/rates?countryCode=${encodeURIComponent(countryCode)}`, {
      auth: false,
    })
      .then((res) => {
        if (active && Array.isArray(res.rates)) {
          setDbRates(res.rates);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [countryCode]);

  const parsedActual = Math.max(0.5, Number(actualKg) || 0.5);
  const parsedL = Math.max(0, Number(lengthCm) || 0);
  const parsedW = Math.max(0, Number(widthCm) || 0);
  const parsedH = Math.max(0, Number(heightCm) || 0);

  const volumetricKg = (parsedL * parsedW * parsedH) / 5000;
  const rawChargeable = Math.max(parsedActual, volumetricKg, 0.5);
  const chargeableWeight = roundHalfKg(rawChargeable);

  const effectiveCourier: CourierCode =
    selectedCourier === "EMS" && countryCode === "AU" ? "GOORITA" : selectedCourier;

  const activeQuote: RateQuoteResult = useMemo(() => {
    const fallback = calculateOfficialRate({
      countryCode,
      courier: effectiveCourier,
      weightKg: chargeableWeight,
      packageType,
      currencyRates,
    });
    const rows = dbRates.filter(
      (r) =>
        r.countryCode === countryCode &&
        r.courier === effectiveCourier &&
        (effectiveCourier !== "DHL" || r.packageType === packageType)
    );
    if (rows.length === 0) return fallback;

    let idr = 0;
    let sla = fallback.sla;
    if (effectiveCourier === "EMS") {
      const base = rows[0];
      const extraSteps = Math.max(0, Math.round((Math.max(1, chargeableWeight) - 1) * 2));
      idr = base.priceIdr + extraSteps * (base.addOnHalfKgIdr || 0);
      sla = base.etaDays || fallback.sla;
    } else {
      const exact = rows.find((r) => Math.abs(r.weightKg - chargeableWeight) < 0.01);
      if (!exact) return fallback;
      idr = exact.priceIdr;
      sla = exact.etaDays || fallback.sla;
    }
    const roundedIdr = Math.round(idr);
    const usd = Number((roundedIdr / currencyRates.IDR).toFixed(2));
    const mvr = Number((usd * currencyRates.MVR).toFixed(2));
    return {
      available: true,
      idr: roundedIdr,
      usd,
      mvr,
      billedKg: chargeableWeight,
      sla,
    };
  }, [chargeableWeight, countryCode, currencyRates, dbRates, effectiveCourier, packageType]);

  const activeUsd = activeQuote.usd;
  const activeIdr = activeQuote.idr;
  const activeMvr = activeQuote.mvr;

  const sliderVal = Math.min(30, Math.max(1, parsedActual));
  const sliderPct = ((sliderVal - 1) / (30 - 1)) * 100;

  function handleQuoteSubmit(e: FormEvent) {
    e.preventDefault();
    if (!quoteEmail.trim()) return;
    setQuoteSent(true);
  }

  return (
    <section
      data-theme="light"
      className={
        embedded
          ? "w-full bg-white text-[var(--dark-main)]"
          : "w-full bg-white text-[var(--dark-main)] py-20 md:py-28"
      }
    >
      <div className={embedded ? "w-full" : "max-w-[1320px] mx-auto px-6 md:px-12"}>
        {showSectionHeader && (
          <div className="text-center mb-14 md:mb-20">
            <p className="text-base md:text-xl font-normal tracking-[-0.02em] text-[var(--dark-main)]/40 mb-5">
              Shipping Rate Calculator
            </p>
            <h2 className="text-[2.25rem] sm:text-[3.5rem] md:text-[4.25rem] font-normal leading-[1.03] tracking-[-0.03em] text-[var(--dark-main)] max-w-2xl mx-auto">
              What&apos;s your shipment costing you?
            </h2>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Clean Underline Inputs + Slider */}
          <div className="lg:col-span-6">
            <p className="text-sm font-normal text-[var(--dark-main)]/40 mb-1">Calculator</p>
            <h3 className="text-[1.75rem] sm:text-[2.375rem] font-normal leading-[1.05] tracking-[-0.02em] text-[var(--dark-main)] mb-8">
              Tell us about your package:
            </h3>

            {/* 2x2 Grid Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-6">
              <div>
                <label
                  htmlFor="calc-weight"
                  className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                >
                  Actual Weight (kg)
                </label>
                <input
                  id="calc-weight"
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={actualKg}
                  onChange={(e) => setActualKg(e.target.value)}
                  className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-length"
                  className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                >
                  Length (cm)
                </label>
                <input
                  id="calc-length"
                  type="number"
                  min={0}
                  value={lengthCm}
                  onChange={(e) => setLengthCm(e.target.value)}
                  className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-width"
                  className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                >
                  Width (cm)
                </label>
                <input
                  id="calc-width"
                  type="number"
                  min={0}
                  value={widthCm}
                  onChange={(e) => setWidthCm(e.target.value)}
                  className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-height"
                  className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                >
                  Height (cm)
                </label>
                <input
                  id="calc-height"
                  type="number"
                  min={0}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Origin, Destination & Tier Inputs */}
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-6">
                <div>
                  <label
                    htmlFor="calc-origin"
                    className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                  >
                    Origin
                  </label>
                  <div
                    id="calc-origin"
                    className="w-full border-b border-[var(--dark-main)]/20 pb-3 pt-1 text-base text-[var(--dark-main)]/75 flex items-center gap-2"
                  >
                    <CurrencyFlag currency="IDR" />
                    <span>Indonesia (Tangerang Hub)</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="calc-country"
                    className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                  >
                    Destination Country
                  </label>
                  <select
                    id="calc-country"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] focus:outline-none transition-colors cursor-pointer"
                  >
                    {OFFICIAL_COUNTRIES.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-6">
                <div>
                  <label
                    htmlFor="calc-tier"
                    className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                  >
                    Preferred Shipping Tier
                  </label>
                  <select
                    id="calc-tier"
                    value={selectedCourier}
                    onChange={(e) => setSelectedCourier(e.target.value as CourierCode)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] focus:outline-none transition-colors cursor-pointer"
                  >
                    {COURIERS.map((c) => {
                      const tierCourier: CourierCode =
                        c.code === "EMS" && countryCode === "AU" ? "GOORITA" : c.code;
                      const q = calculateOfficialRate({
                        countryCode,
                        courier: tierCourier,
                        weightKg: chargeableWeight,
                        packageType,
                      });
                      return (
                        <option key={c.code} value={c.code}>
                          {c.label} {!q.available ? "(Not available)" : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="calc-pkg-type"
                    className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                  >
                    Shipment Type (Express)
                  </label>
                  <select
                    id="calc-pkg-type"
                    value={packageType}
                    onChange={(e) => setPackageType(e.target.value as PackageType)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="PACKAGE">Package / Goods</option>
                    <option value="DOCUMENT">Document (≤ 2 kg)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Range Slider */}
            <div className="mt-8">
              <label
                htmlFor="calc-weight-slider"
                className="block text-sm font-normal text-[var(--dark-main)]/85 mb-4"
              >
                Adjust estimated package weight (kg):
              </label>
              <input
                id="calc-weight-slider"
                type="range"
                min={1}
                max={30}
                step={0.5}
                value={sliderVal}
                onChange={(e) => setActualKg(e.target.value)}
                style={{
                  background: `linear-gradient(to right, var(--dark-main) ${sliderPct}%, rgba(var(--dark-main-rgb), 0.2) ${sliderPct}%)`,
                }}
                className="roi-range-slider w-full cursor-pointer"
              />
              <div className="mt-2.5 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] tabular-nums">
                <span className="text-[var(--dark-main)]/40">1 KG - LIGHT</span>
                <span className="font-medium text-[var(--dark-main)]">15 KG - MEDIUM</span>
                <span className="text-[var(--dark-main)]/40">30 KG - BULK</span>
              </div>
            </div>
          </div>

          {/* Right Column: Dark Notched Results Card */}
          <div className="lg:col-span-6 relative">
            {/* Stepped Chamfered Top Notch */}
            <div
              className="relative overflow-hidden rounded-2xl bg-[var(--dark-main)] text-[#f9f9ff] p-7 sm:p-9 shadow-xl"
              style={{
                clipPath:
                  "polygon(0 20px, 44% 20px, 48% 0, 100% 0, 100% 100%, 0 100%)",
              }}
            >
              {/* Ambient Emerald Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--brand-accent)]/20 blur-3xl"
              />

              {/* Top Summary */}
              <div className="relative z-10 pt-3">
                <p className="text-xl sm:text-2xl font-normal tracking-[-0.02em]">
                  <span className="text-[#f9f9ff]">With IndoRaajje </span>
                  <span className="text-[#f9f9ff]/55">estimated shipping</span>
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <CurrencyFlag currency="USD" className="h-5 w-7 rounded-[3px] border border-white/20" />
                  <p className="text-[2.25rem] sm:text-[2.75rem] font-normal leading-none tracking-[-0.03em] tabular-nums text-white">
                    {activeQuote.available ? `$ ${activeUsd.toFixed(2)} USD` : "Not Available"}
                  </p>
                </div>

                {activeQuote.available ? (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm tabular-nums text-[#f9f9ff]/80">
                    <span className="inline-flex items-center gap-1.5">
                      <CurrencyFlag currency="IDR" />
                      <span>Rp {activeIdr.toLocaleString("id-ID")}</span>
                    </span>
                    <span className="text-white/30">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <CurrencyFlag currency="MVR" />
                      <span>
                        MVR{" "}
                        {activeMvr.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </span>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-amber-300/90">
                    {activeQuote.note ?? "This shipping tier is not available for this destination/weight."}
                  </p>
                )}

                <p className="mt-3 text-xs sm:text-sm text-[#f9f9ff]/65 tabular-nums">
                  Billed Weight:{" "}
                  <span className="font-semibold text-[var(--brand-accent)]">
                    {activeQuote.billedKg.toFixed(1)} kg
                  </span>{" "}
                  (Actual {parsedActual.toFixed(2)} kg · Volumetric {volumetricKg.toFixed(2)} kg)
                </p>
              </div>

              {/* Animated Divider */}
              <div className="relative my-7 h-px w-full overflow-hidden bg-white/15">
                <div className="animate-divider-glow h-full w-28 bg-gradient-to-r from-transparent via-[var(--brand-accent)] to-transparent" />
              </div>

              {/* Tier Breakdown */}
              <div className="relative z-10">
                <p className="text-sm font-medium text-[#f9f9ff]/80 mb-4">
                  Estimated rates by shipping tier:
                </p>

                <div className="space-y-3">
                  {COURIERS.map(({ code, label }) => {
                    const tierCourier: CourierCode =
                      code === "EMS" && countryCode === "AU" ? "GOORITA" : code;
                    const q = calculateOfficialRate({
                      countryCode,
                      courier: tierCourier,
                      weightKg: chargeableWeight,
                      packageType,
                    });
                    const isSelected = selectedCourier === code;

                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedCourier(code)}
                        className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-white/10 ring-1 ring-[var(--brand-accent)]/60"
                            : "hover:bg-white/5"
                        }`}
                      >
                        <div className="text-xs sm:text-sm">
                          <span className="font-medium text-white">{label}</span>{" "}
                          <span className="text-white/50">
                            ({q.sla}
                            {q.note ? ` · ${q.note}` : ""})
                          </span>
                        </div>

                        {q.available ? (
                          <div className="text-right tabular-nums">
                            <p className="text-sm font-semibold text-white">
                              $ {q.usd.toFixed(2)}
                            </p>
                            <p className="text-[11px] text-white/60">
                              Rp {q.idr.toLocaleString("id-ID")} · MVR{" "}
                              {q.mvr.toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-white/45">
                            Not available
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Embedded CTA Sub-card */}
              <div className="relative z-10 mt-7 rounded-xl border border-white/10 bg-white/[0.06] p-5 sm:p-6">
                <h4 className="text-lg sm:text-xl font-normal text-white tracking-[-0.02em]">
                  Want to know more?
                </h4>
                <p className="mt-1.5 text-xs sm:text-sm text-white/65 leading-relaxed">
                  Enter your email below if you would like a custom bulk quote or assisted
                  shopping estimate from our team.
                </p>

                {quoteSent ? (
                  <p className="mt-4 rounded-lg bg-[var(--brand-accent)]/20 border border-[var(--brand-accent)]/40 px-4 py-3 text-xs sm:text-sm text-emerald-200">
                    Thank you! Our team will send a tailored shipping quote to{" "}
                    <strong className="text-white">{quoteEmail}</strong>.
                  </p>
                ) : (
                  <form
                    onSubmit={handleQuoteSubmit}
                    className="mt-5 flex flex-col sm:flex-row sm:items-end gap-4"
                  >
                    <div className="flex-1">
                      <label
                        htmlFor="calc-cta-email"
                        className="block text-xs text-white/75 mb-1"
                      >
                        Work Email
                      </label>
                      <input
                        id="calc-cta-email"
                        type="email"
                        required
                        value={quoteEmail}
                        onChange={(e) => setQuoteEmail(e.target.value)}
                        placeholder="name@email.com"
                        className="w-full border-b border-white/25 focus:border-[var(--brand-accent)] bg-transparent pb-2.5 pt-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!quoteEmail.trim()}
                      className="h-[48px] px-7 rounded-lg bg-[#f0f0f0] text-[var(--dark-main)] hover:bg-[var(--brand-accent)] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed font-mono text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 cursor-pointer shrink-0"
                    >
                      SUBMIT
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
