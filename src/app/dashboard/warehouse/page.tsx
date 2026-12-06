"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { INITIAL_WAREHOUSE_PACKAGES } from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { WarehousePackage } from "@/types/dashboard";
import { CURRENCY_RATES, DESTINATION_RATES } from "@/data/mock-rates";
import { CourierCode, SERVICE_TIER_LABELS } from "@/types/logistics";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { CheckCircle2 } from "lucide-react";

const COURIER_OPTIONS: { code: CourierCode; label: string }[] = [
  { code: "DHL", label: SERVICE_TIER_LABELS.DHL },
  { code: "EMS", label: SERVICE_TIER_LABELS.EMS },
  { code: "REDBOX", label: SERVICE_TIER_LABELS.REDBOX },
];

export default function WarehouseCheckoutPage() {
  const [packages, setPackages] = useState<WarehousePackage[]>(INITIAL_WAREHOUSE_PACKAGES);
  const [selectedIds, setSelectedIds] = useState<string[]>(["pkg-1"]);
  const [countryCode, setCountryCode] = useState("MV");
  const [courier, setCourier] = useState<CourierCode>("DHL");
  const [recipientAddress, setRecipientAddress] = useState(
    "H. Orchid Magu, Malé 20094, Maldives"
  );
  const [checkedOutCode, setCheckedOutCode] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ packages?: WarehousePackage[]; items?: WarehousePackage[] }>("/customer/packages")
      .then((res) => {
        const list = res.packages ?? res.items;
        if (Array.isArray(list)) {
          setPackages(list);
          const readyIds = list.filter((p) => p.status === "READY_TO_SHIP").map((p) => p.id);
          setSelectedIds(readyIds.slice(0, 1));
        }
      })
      .catch(() => {});
  }, []);

  const selectedPackages = packages.filter((p) =>
    selectedIds.includes(p.id)
  );
  const totalChargeableKg = selectedPackages.reduce(
    (sum, p) => sum + Math.max(p.actualWeightKg, p.volumetricWeightKg),
    0
  );
  const destination =
    DESTINATION_RATES.find((d) => d.countryCode === countryCode) ?? DESTINATION_RATES[0];
  const effectiveCourier: CourierCode =
    courier === "EMS" && countryCode === "MV" ? "EMS" : courier === "EMS" && countryCode === "AU" ? "GOORITA" : courier;
  const shippingFeeUsd = totalChargeableKg * destination.ratesPerKgUsd[effectiveCourier];
  const shippingFeeIdr = Math.round(shippingFeeUsd * CURRENCY_RATES.IDR);
  const shippingFeeMvr = shippingFeeUsd * CURRENCY_RATES.MVR;

  function togglePackage(id: string, ready: boolean) {
    if (!ready) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleCheckout() {
    if (selectedPackages.length === 0) return;
    setCheckoutError(null);
    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{
          shipment: { shipmentNo: string; trackingCode: string };
        }>("/customer/shipments/checkout", {
          method: "POST",
          body: JSON.stringify({
            packageIds: selectedIds,
            countryCode,
            courier: effectiveCourier,
            recipientAddress: recipientAddress.trim(),
          }),
        });
        setCheckedOutCode(res.shipment?.trackingCode || res.shipment?.shipmentNo || "CREATED");
        setPackages((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        setSelectedIds([]);
        return;
      } catch (err) {
        setCheckoutError(err instanceof Error ? err.message : "Checkout gagal.");
        return;
      }
    }
    setCheckedOutCode(`SHP-2611-${Math.floor(100 + Math.random() * 899)}`);
  }

  return (
    <div className="space-y-6">
      {checkoutError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {checkoutError}
        </div>
      )}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-[var(--dark-main)]">
          Warehouse Packages &amp; Shipping Options
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select 1 package to ship directly, or select multiple packages to{" "}
          <strong className="font-semibold text-[var(--dark-main)]">Consolidate</strong> before choosing a
          worldwide shipping tier.
        </p>

        <div className="mt-5 space-y-3">
          {packages.map((pkg) => {
            const ready = pkg.status === "READY_TO_SHIP";
            const checked = selectedIds.includes(pkg.id);
            const chargeable = Math.max(pkg.actualWeightKg, pkg.volumetricWeightKg);

            return (
              <label
                key={pkg.id}
                className={`flex cursor-pointer flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                  !ready
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-75"
                    : checked
                    ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/5"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    disabled={!ready}
                    checked={checked}
                    onChange={() => togglePackage(pkg.id, ready)}
                    className="mt-1 h-4 w-4 accent-[var(--brand-accent)]"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-xs font-semibold text-[var(--dark-main)]">
                        {pkg.packageNo}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        {pkg.source === "ASSISTED" ? "Assisted" : "Self-Shopping"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          ready ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {ready ? "Ready to Ship" : "Pending Invoice Verification"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--dark-main)]">{pkg.description}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Received: {pkg.receivedAt} · Dimensions: {pkg.lengthCm}×{pkg.widthCm}×{pkg.heightCm} cm
                    </p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <p className="text-slate-500">
                    Actual {pkg.actualWeightKg} kg · Vol {pkg.volumetricWeightKg} kg
                  </p>
                  <p className="tabular-nums text-sm font-semibold text-[var(--dark-main)]">
                    {chargeable.toFixed(2)} kg
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-[var(--dark-main)]">
          Shipping Checkout ({selectedPackages.length > 1 ? "Consolidated" : "Single Package"})
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="chk-country" className="block text-xs font-medium text-slate-700">
              Destination Country (Worldwide)
            </label>
            <select
              id="chk-country"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            >
              {DESTINATION_RATES.map((d) => (
                <option key={d.countryCode} value={d.countryCode}>
                  {d.countryName} ({d.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="chk-addr" className="block text-xs font-medium text-slate-700">
              Recipient Full Address
            </label>
            <input
              id="chk-addr"
              type="text"
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-slate-700">Select Shipping Service</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {COURIER_OPTIONS.map((opt) => {
              const active = courier === opt.code;
              const estUsd = totalChargeableKg * destination.ratesPerKgUsd[opt.code];
              const estIdr = Math.round(estUsd * CURRENCY_RATES.IDR);
              const estMvr = estUsd * CURRENCY_RATES.MVR;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setCourier(opt.code)}
                  className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/5"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-semibold text-[var(--dark-main)]">{opt.label}</p>
                  <p className="text-xs text-slate-500">ETA {destination.etaDays[opt.code]}</p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 tabular-nums text-sm font-bold text-[var(--brand-accent)]">
                    <CurrencyFlag currency="USD" />
                    <span>${estUsd.toFixed(2)} USD</span>
                  </p>
                  <div className="mt-1 space-y-0.5 tabular-nums text-[11px] text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <CurrencyFlag currency="IDR" />
                      <span>Rp {estIdr.toLocaleString("id-ID")}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <CurrencyFlag currency="MVR" />
                      <span>
                        MVR{" "}
                        {estMvr.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="text-sm space-y-1.5">
            <p className="text-slate-600">
              {selectedPackages.length} package(s) selected ({totalChargeableKg.toFixed(2)} kg)
            </p>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Total Shipping
              </p>
              <div className="mt-1 space-y-1 tabular-nums">
                <p className="flex items-center gap-1.5 text-base font-bold text-[var(--dark-main)]">
                  <CurrencyFlag currency="USD" />
                  <span>${shippingFeeUsd.toFixed(2)} USD</span>
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-600">
                  <CurrencyFlag currency="IDR" />
                  <span>Rp {shippingFeeIdr.toLocaleString("id-ID")}</span>
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-600">
                  <CurrencyFlag currency="MVR" />
                  <span>
                    MVR{" "}
                    {shippingFeeMvr.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedPackages.length === 0}
            onClick={handleCheckout}
            className="rounded-full bg-[var(--brand-accent)] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Create Shipment &amp; Pay
          </button>
        </div>

        {checkedOutCode && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[var(--brand-accent)]" />
              <span>
                Shipment <strong className="tabular-nums">{checkedOutCode}</strong> created with{" "}
                {SERVICE_TIER_LABELS[courier]}.
              </span>
            </div>
            <Link
              href="/dashboard/shipments"
              className="font-semibold text-emerald-800 underline"
            >
              View Shipment History
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
