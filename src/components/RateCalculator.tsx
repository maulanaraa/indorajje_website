"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { CURRENCY_RATES } from "@/data/mock-rates";
import {
  calculateChargeableWeight,
  calculateOfficialRate,
  OFFICIAL_COUNTRIES,
  PackageType,
  RateQuoteResult,
  roundHalfKg,
} from "@/lib/calculate-rate";
import { CourierCode, SERVICE_TIER_LABELS } from "@/types/logistics";
import { CurrencyFlag } from "@/components/CurrencyFlag";

export function RateCalculator({
  embedded = false,
  showSectionHeader = true,
  theme = "default",
  headingClassName,
  hideQuoteRequest = false,
  keepCardNotch = false,
}: {
  embedded?: boolean;
  showSectionHeader?: boolean;
  theme?: "default" | "light-brand";
  headingClassName?: string;
  hideQuoteRequest?: boolean;
  keepCardNotch?: boolean;
}) {
  const isLightBrand = theme === "light-brand";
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

  const parsedActual = Math.max(0.1, Number(actualKg) || 0.1);
  const parsedL = Math.max(0, Number(lengthCm) || 0);
  const parsedW = Math.max(0, Number(widthCm) || 0);
  const parsedH = Math.max(0, Number(heightCm) || 0);

  const chargeableWeightInfo = useMemo(
    () => calculateChargeableWeight(parsedActual, parsedL, parsedW, parsedH),
    [parsedActual, parsedL, parsedW, parsedH]
  );
  const chargeableWeight = chargeableWeightInfo.billedKg;
  const volumetricKg = chargeableWeightInfo.volumetricKg;

  const visibleCouriers: { code: CourierCode; label: string }[] = useMemo(() => {
    const base: { code: CourierCode; label: string }[] = [
      { code: "DHL", label: SERVICE_TIER_LABELS.DHL },
      { code: "EMS", label: SERVICE_TIER_LABELS.EMS },
    ];
    if (countryCode === "AU") {
      base.push({ code: "GOORITA", label: "Priority (Goorita)" });
    }
    if (countryCode === "MV") {
      base.push({ code: "REDBOX", label: SERVICE_TIER_LABELS.REDBOX });
    }
    return base;
  }, [countryCode]);

  const effectiveCourier: CourierCode = useMemo(() => {
    if (selectedCourier === "REDBOX" && countryCode !== "MV") return "DHL";
    if (selectedCourier === "GOORITA" && countryCode !== "AU") return "DHL";
    return selectedCourier;
  }, [countryCode, selectedCourier]);

  const availableCountries = useMemo(() => {
    if (effectiveCourier === "REDBOX") {
      return OFFICIAL_COUNTRIES.filter((c) => c.code === "MV");
    }
    return OFFICIAL_COUNTRIES;
  }, [effectiveCourier]);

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
      const lookupKg = roundHalfKg(chargeableWeight);
      const base = rows[0];
      const extraSteps = Math.max(0, Math.round((Math.max(1, lookupKg) - 1) * 2));
      idr = base.priceIdr + extraSteps * (base.addOnHalfKgIdr || 0);
      sla = base.etaDays || fallback.sla;
    } else if (effectiveCourier === "REDBOX") {
      return fallback;
    } else {
      const lookupKg = roundHalfKg(chargeableWeight);
      const exact = rows.find((r) => Math.abs(r.weightKg - lookupKg) < 0.01);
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

  const activeIdr = activeQuote.idr;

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
          : isLightBrand
            ? "w-full bg-white text-[var(--dark-main)] py-[100px]"
            : "w-full bg-white text-[var(--dark-main)] py-20 md:py-28"
      }
    >
      <div className={embedded ? "w-full" : "max-w-[1320px] mx-auto px-6 md:px-12"}>
        {showSectionHeader && (
          <div className="text-center mb-14 md:mb-20">
            <p
              className={
                isLightBrand
                  ? "text-xs font-bold uppercase tracking-wider text-[#0068A8] mb-3"
                  : "text-base md:text-xl font-normal tracking-[-0.02em] text-[var(--dark-main)]/40 mb-5"
              }
            >
              Shipping Rate Calculator
            </p>
            <h2
              className={
                headingClassName ??
                "text-[2.25rem] sm:text-[3.5rem] md:text-[4.25rem] font-normal leading-[1.03] tracking-[-0.03em] text-[var(--dark-main)] max-w-2xl mx-auto"
              }
            >
              What&apos;s your shipment costing you?
            </h2>
          </div>
        )}

        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 ${
            hideQuoteRequest ? "items-stretch" : "items-start"
          }`}
        >
          {/* Left Column: Clean Underline Inputs + Slider */}
          <div className="min-w-0 lg:col-span-6">
            <p className="text-sm font-normal text-[var(--dark-main)]/40 mb-1">Calculator</p>
            <h3 className="text-[1.75rem] sm:text-[2.375rem] font-normal leading-[1.05] tracking-[-0.02em] text-[var(--dark-main)] mb-8">
              Tell us about your package:
            </h3>

            {/* Origin & Destination at Top */}
            <div className="space-y-6">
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
                    <span>Indonesia</span>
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
                    onChange={(e) => {
                      const nextCountry = e.target.value;
                      setCountryCode(nextCountry);
                      if (selectedCourier === "REDBOX" && nextCountry !== "MV") {
                        setSelectedCourier("DHL");
                      }
                      if (selectedCourier === "GOORITA" && nextCountry !== "AU") {
                        setSelectedCourier("DHL");
                      }
                    }}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] focus:outline-none transition-colors cursor-pointer"
                  >
                    {availableCountries.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Weight + Preferred Tier + Shipment Type */}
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
                    min={0.1}
                    step={0.1}
                    value={actualKg}
                    onChange={(e) => setActualKg(e.target.value)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-tier"
                    className="block text-sm font-normal text-[var(--dark-main)]/75 mb-1.5"
                  >
                    Preferred Shipping Tier
                  </label>
                  <select
                    id="calc-tier"
                    value={effectiveCourier}
                    onChange={(e) => {
                      const nextCourier = e.target.value as CourierCode;
                      setSelectedCourier(nextCourier);
                      if (nextCourier === "REDBOX") {
                        setCountryCode("MV");
                      } else if (nextCourier === "GOORITA") {
                        setCountryCode("AU");
                      }
                    }}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-base text-[var(--dark-main)] focus:outline-none transition-colors cursor-pointer"
                  >
                    {visibleCouriers.map((c) => {
                      const q = calculateOfficialRate({
                        countryCode,
                        courier: c.code,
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
              </div>

              {/* Aligned Dimensions Row (L x W x H) */}
              <div className="grid grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-6">
                <div>
                  <label
                    htmlFor="calc-length"
                    className="block text-xs sm:text-sm font-normal text-[var(--dark-main)]/75 mb-1.5 whitespace-nowrap"
                  >
                    Length (cm)
                  </label>
                  <input
                    id="calc-length"
                    type="number"
                    min={0}
                    value={lengthCm}
                    onChange={(e) => setLengthCm(e.target.value)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-sm sm:text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-width"
                    className="block text-xs sm:text-sm font-normal text-[var(--dark-main)]/75 mb-1.5 whitespace-nowrap"
                  >
                    Width (cm)
                  </label>
                  <input
                    id="calc-width"
                    type="number"
                    min={0}
                    value={widthCm}
                    onChange={(e) => setWidthCm(e.target.value)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-sm sm:text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-height"
                    className="block text-xs sm:text-sm font-normal text-[var(--dark-main)]/75 mb-1.5 whitespace-nowrap"
                  >
                    Height (cm)
                  </label>
                  <input
                    id="calc-height"
                    type="number"
                    min={0}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full border-b border-[var(--dark-main)]/20 focus:border-[var(--dark-main)] bg-transparent pb-3 pt-1 text-sm sm:text-base text-[var(--dark-main)] tabular-nums focus:outline-none transition-colors"
                  />
                </div>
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
                  background: isLightBrand
                    ? `linear-gradient(to right, #0068A8 ${sliderPct}%, rgba(0, 104, 168, 0.2) ${sliderPct}%)`
                    : `linear-gradient(to right, var(--dark-main) ${sliderPct}%, rgba(var(--dark-main-rgb), 0.2) ${sliderPct}%)`,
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

          {/* Right Column: Results Card */}
          <div className={`min-w-0 lg:col-span-6 relative ${hideQuoteRequest ? "flex flex-col" : ""}`}>
            <div
              className={
                isLightBrand
                  ? `relative overflow-hidden ${
                      keepCardNotch ? "rounded-2xl" : "rounded-3xl"
                    } bg-gradient-to-br from-[#004473] via-[#0068A8] to-[#0284C7] text-white p-7 sm:p-9 shadow-xl ${
                      hideQuoteRequest ? "flex-1 flex flex-col justify-center" : ""
                    }`
                  : `relative overflow-hidden rounded-2xl bg-[var(--dark-main)] text-[#f9f9ff] p-7 sm:p-9 shadow-xl ${
                      hideQuoteRequest ? "flex-1 flex flex-col justify-center" : ""
                    }`
              }
              style={
                !isLightBrand || keepCardNotch
                  ? {
                      clipPath:
                        "polygon(0 20px, 44% 20px, 48% 0, 100% 0, 100% 100%, 0 100%)",
                    }
                  : undefined
              }
            >
              {/* Ambient Glow */}
              <div
                aria-hidden="true"
                className={
                  isLightBrand
                    ? "pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/15 blur-3xl"
                    : "pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--brand-accent)]/20 blur-3xl"
                }
              />

              {/* Top Summary */}
              <div className={`relative z-10 ${keepCardNotch ? "pt-4" : "pt-1"}`}>
                <p
                  className={
                    isLightBrand
                      ? "text-sm font-bold uppercase tracking-wider text-white/80"
                      : "text-xl sm:text-2xl font-normal tracking-[-0.02em] text-[#f9f9ff]/75"
                  }
                >
                  estimated shipping price
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <CurrencyFlag
                    currency="IDR"
                    className={
                      isLightBrand
                        ? "h-5 w-7 rounded-[4px] border border-white/30"
                        : "h-5 w-7 rounded-[3px] border border-white/20"
                    }
                  />
                  <p
                    className={
                      isLightBrand
                        ? "text-[2.25rem] sm:text-[2.75rem] font-bold leading-none tracking-[-0.03em] tabular-nums text-white"
                        : "text-[2.25rem] sm:text-[2.75rem] font-normal leading-none tracking-[-0.03em] tabular-nums text-white"
                    }
                  >
                    {activeQuote.available
                      ? `Rp ${activeIdr.toLocaleString("id-ID")}`
                      : "Not Available"}
                  </p>
                </div>

                {!activeQuote.available && (
                  <p
                    className={
                      isLightBrand
                        ? "mt-3 text-sm text-[#FFD1D7]"
                        : "mt-3 text-sm text-amber-300/90"
                    }
                  >
                    {activeQuote.note ?? "This shipping tier is not available for this destination/weight."}
                  </p>
                )}

                <p
                  className={
                    isLightBrand
                      ? "mt-3 text-xs sm:text-sm text-white/80 tabular-nums"
                      : "mt-3 text-xs sm:text-sm text-[#f9f9ff]/65 tabular-nums"
                  }
                >
                  Billed Weight:{" "}
                  <span
                    className={
                      isLightBrand
                        ? "font-bold text-[#FFD1D7]"
                        : "font-semibold text-[var(--brand-accent)]"
                    }
                  >
                    {activeQuote.billedKg} kg
                  </span>{" "}
                  (Actual {parsedActual.toFixed(2)} kg · Volumetric {volumetricKg.toFixed(2)} kg)
                </p>
              </div>

              {/* Animated Divider */}
              <div
                className={
                  isLightBrand
                    ? "relative my-7 h-px w-full overflow-hidden bg-white/20"
                    : "relative my-7 h-px w-full overflow-hidden bg-white/15"
                }
              >
                <div
                  className={
                    isLightBrand
                      ? "animate-divider-glow h-full w-28 bg-gradient-to-r from-transparent via-[#E01A35] to-transparent"
                      : "animate-divider-glow h-full w-28 bg-gradient-to-r from-transparent via-[var(--brand-accent)] to-transparent"
                  }
                />
              </div>

              {/* Tier Breakdown */}
              <div className="relative z-10">
                <p
                  className={
                    isLightBrand
                      ? "text-sm font-semibold text-white/90 mb-4"
                      : "text-sm font-medium text-[#f9f9ff]/80 mb-4"
                  }
                >
                  Estimated rates by shipping tier:
                </p>

                <div className="space-y-2.5">
                  {visibleCouriers.map(({ code, label }) => {
                    const q = calculateOfficialRate({
                      countryCode,
                      courier: code,
                      weightKg: chargeableWeight,
                      packageType,
                    });
                    const isSelected = effectiveCourier === code;

                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedCourier(code)}
                        className={
                          isLightBrand
                            ? `w-full flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-white text-[#004473] shadow-md ring-2 ring-[#E01A35]"
                                  : "bg-white/10 border border-white/20 text-white hover:bg-white/20"
                              }`
                            : `w-full flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-white/10 ring-1 ring-[var(--brand-accent)]/60"
                                  : "hover:bg-white/5"
                              }`
                        }
                      >
                        <div className="text-xs sm:text-sm">
                          <span
                            className={
                              isLightBrand
                                ? isSelected
                                  ? "font-bold text-[#004473]"
                                  : "font-semibold text-white"
                                : "font-medium text-white"
                            }
                          >
                            {label}
                          </span>{" "}
                          <span
                            className={
                              isLightBrand
                                ? isSelected
                                  ? "text-slate-500"
                                  : "text-white/75"
                                : "text-white/50"
                            }
                          >
                            ({q.sla}
                            {q.note ? ` · ${q.note}` : ""})
                          </span>
                        </div>

                        {q.available ? (
                          <div className="text-right tabular-nums">
                            <p
                              className={
                                isLightBrand
                                  ? isSelected
                                    ? "text-sm font-bold text-[#0068A8]"
                                    : "text-sm font-bold text-white"
                                  : "text-sm font-semibold text-white"
                              }
                            >
                              Rp {q.idr.toLocaleString("id-ID")}
                            </p>
                          </div>
                        ) : (
                          <span
                            className={
                              isLightBrand
                                ? isSelected
                                  ? "text-xs font-medium text-slate-400"
                                  : "text-xs font-medium text-white/60"
                                : "text-xs font-medium text-white/45"
                            }
                          >
                            Not available
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Embedded CTA Sub-card */}
              {!hideQuoteRequest && (
                <div
                  className={
                    isLightBrand
                      ? "relative z-10 mt-7 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xs p-5 sm:p-6"
                      : "relative z-10 mt-7 rounded-xl border border-white/10 bg-white/[0.06] p-5 sm:p-6"
                  }
                >
                  <h4
                    className={
                      isLightBrand
                        ? "text-lg sm:text-xl font-bold text-white tracking-[-0.02em]"
                        : "text-lg sm:text-xl font-normal text-white tracking-[-0.02em]"
                    }
                  >
                    Want to know more?
                  </h4>
                  <p
                    className={
                      isLightBrand
                        ? "mt-1.5 text-xs sm:text-sm text-white/80 leading-relaxed"
                        : "mt-1.5 text-xs sm:text-sm text-white/65 leading-relaxed"
                    }
                  >
                    Enter your email below if you would like a custom bulk quote or assisted
                    shopping estimate from our team.
                  </p>

                  {quoteSent ? (
                    <p
                      className={
                        isLightBrand
                          ? "mt-4 rounded-2xl bg-white/15 border border-white/25 px-4 py-3 text-xs sm:text-sm text-white"
                          : "mt-4 rounded-lg bg-[var(--brand-accent)]/20 border border-[var(--brand-accent)]/40 px-4 py-3 text-xs sm:text-sm text-emerald-200"
                      }
                    >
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
                          className={
                            isLightBrand
                              ? "block text-xs font-medium text-white/85 mb-1"
                              : "block text-xs text-white/75 mb-1"
                          }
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
                          className={
                            isLightBrand
                              ? "w-full border-b border-white/35 focus:border-white bg-transparent pb-2.5 pt-1 text-sm text-white placeholder:text-white/55 focus:outline-none"
                              : "w-full border-b border-white/25 focus:border-[var(--brand-accent)] bg-transparent pb-2.5 pt-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
                          }
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={!quoteEmail.trim()}
                        className={
                          isLightBrand
                            ? "button-brand-red h-[46px] px-7 disabled:opacity-50 disabled:cursor-not-allowed font-mono text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer shrink-0"
                            : "h-[48px] px-7 rounded-lg bg-[#f0f0f0] text-[var(--dark-main)] hover:bg-[var(--brand-accent)] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed font-mono text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 cursor-pointer shrink-0"
                        }
                      >
                        <span>SUBMIT</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
