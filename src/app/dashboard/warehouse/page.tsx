"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { INITIAL_WAREHOUSE_PACKAGES } from "@/data/mock-dashboard";
import { apiFetch, getPresignedViewUrl, hasAuthToken, uploadPdfToPresignedUrl } from "@/lib/api-client";
import { formatDate } from "@/lib/format-date";
import { useDemoMode } from "@/lib/use-demo-mode";
import { WarehousePackage } from "@/types/dashboard";
import { CURRENCY_RATES, DESTINATION_RATES } from "@/data/mock-rates";
import { calculateOfficialRate, OFFICIAL_COUNTRIES } from "@/lib/calculate-rate";
import { CourierCode, SERVICE_TIER_LABELS } from "@/types/logistics";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { DashboardEmptyState, DashboardErrorState, ListSkeleton } from "@/components/dashboard/DashboardStates";
import { CheckCircle2, Eye, FileText, PackageOpen, Upload, X } from "lucide-react";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";

const COURIER_OPTIONS: { code: CourierCode; label: string }[] = [
  { code: "DHL", label: SERVICE_TIER_LABELS.DHL },
  { code: "EMS", label: SERVICE_TIER_LABELS.EMS },
  { code: "REDBOX", label: SERVICE_TIER_LABELS.REDBOX },
];

function selectableIds(list: WarehousePackage[]) {
  return list
    .filter((p) => p.invoiceVerified && (p.status === "READY_TO_SEND" || p.status === "READY_TO_SHIP"))
    .map((p) => p.id)
    .slice(0, 1);
}

type SavedAddress = {
  id: string;
  label: string;
  country: string;
  city: string;
  addressLine: string;
  postalCode?: string;
  isDefault: boolean;
};

function findDestination(country: string) {
  const key = country.trim().toLowerCase();
  const fromRates = DESTINATION_RATES.find(
    (d) => d.countryCode.toLowerCase() === key || d.countryName.toLowerCase() === key
  );
  if (fromRates) return fromRates;
  const fromOfficial = OFFICIAL_COUNTRIES.find(
    (d) => d.code.toLowerCase() === key || d.name.toLowerCase() === key
  );
  return fromOfficial ? { countryCode: fromOfficial.code, countryName: fromOfficial.name } : undefined;
}

export default function WarehouseCheckoutPage() {
  const isDemo = useDemoMode();
  const [packages, setPackages] = useState<WarehousePackage[] | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[] | null>(null);
  const [addressId, setAddressId] = useState("");
  const [packageError, setPackageError] = useState(false);
  const [addressError, setAddressError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    selectableIds(INITIAL_WAREHOUSE_PACKAGES)
  );
  const [countryCode, setCountryCode] = useState("MV");
  const [courier, setCourier] = useState<CourierCode>("DHL");
  const [recipientAddress, setRecipientAddress] = useState(
    "H. Orchid Magu, Malé 20094, Maldives"
  );
  const [checkedOutCode, setCheckedOutCode] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [uploadingPkgId, setUploadingPkgId] = useState<string | null>(null);
  const [uploadedInvoices, setUploadedInvoices] = useState<
    Record<string, { name: string; url: string }>
  >({});
  const [detailPkg, setDetailPkg] = useState<(WarehousePackage & { photoKeys?: string[]; invoiceFileKey?: string }) | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  useEffect(() => {
    if (!hasAuthToken()) {
      try {
        const raw = localStorage.getItem("demo_customer_addresses");
        if (raw) {
          const list = JSON.parse(raw) as SavedAddress[];
          if (Array.isArray(list) && list.length > 0) {
            setAddresses(list);
            const preferred = list.find((a) => a.isDefault) ?? list[0];
            setAddressId(preferred.id);
            const dest = findDestination(preferred.country);
            if (dest) setCountryCode(dest.countryCode);
          }
        }
      } catch {}
      return;
    }
    apiFetch<{ packages?: WarehousePackage[]; items?: WarehousePackage[] }>("/customer/packages")
      .then((res) => {
        const list = res.packages ?? res.items ?? [];
        setPackages(list);
        setSelectedIds(selectableIds(list));
      })
      .catch(() => setPackageError(true));

    apiFetch<{ addresses?: SavedAddress[]; items?: SavedAddress[] }>("/customer/addresses")
      .then((res) => {
        const list = res.addresses ?? res.items ?? [];
        setAddresses(list);
        const preferred = list.find((a) => a.isDefault) ?? list[0];
        if (!preferred) return;
        setAddressId(preferred.id);
        const dest = findDestination(preferred.country);
        if (dest) setCountryCode(dest.countryCode);
      })
      .catch(() => setAddressError(true));
  }, [reloadKey]);

  function retry() {
    setPackageError(false);
    setAddressError(false);
    setPackages(null);
    setAddresses(null);
    setReloadKey((key) => key + 1);
  }

  function selectAddress(id: string) {
    setAddressId(id);
    const chosen = addresses?.find((a) => a.id === id);
    const dest = chosen ? findDestination(chosen.country) : undefined;
    if (dest) setCountryCode(dest.countryCode);
  }

  const packageList = isDemo ? INITIAL_WAREHOUSE_PACKAGES : packages ?? [];
  const selectedAddress = addresses?.find((a) => a.id === addressId);
  const hasReadyPackage = packageList.some(
    (p) => p.status === "READY_TO_SEND" || p.status === "READY_TO_SHIP"
  );
  const selectedPackages = packageList.filter((p) =>
    selectedIds.includes(p.id)
  );
  const totalChargeableKg = selectedPackages.reduce(
    (sum, p) => sum + Math.max(p.actualWeightKg, p.volumetricWeightKg),
    0
  );
  const destination =
    DESTINATION_RATES.find((d) => d.countryCode === countryCode) ?? DESTINATION_RATES[0];
  const availableCouriers: { code: CourierCode; label: string }[] = [
    { code: "DHL", label: SERVICE_TIER_LABELS.DHL },
    { code: "EMS", label: SERVICE_TIER_LABELS.EMS },
    ...(countryCode === "AU"
      ? [{ code: "GOORITA" as CourierCode, label: "Priority (Goorita)" }]
      : []),
    ...(countryCode === "MV"
      ? [{ code: "REDBOX" as CourierCode, label: SERVICE_TIER_LABELS.REDBOX }]
      : []),
  ];
  const effectiveCourier: CourierCode =
    courier === "REDBOX" && countryCode !== "MV"
      ? "DHL"
      : courier === "GOORITA" && countryCode !== "AU"
      ? "DHL"
      : courier;
  const officialQuote =
    totalChargeableKg > 0
      ? calculateOfficialRate({
          countryCode,
          courier: effectiveCourier,
          weightKg: totalChargeableKg,
          packageType: "PACKAGE",
        })
      : null;
  const shippingFeeUsd = officialQuote?.usd ?? 0;
  const shippingFeeIdr = officialQuote?.idr ?? Math.round(shippingFeeUsd * CURRENCY_RATES.IDR);
  const shippingFeeMvr = officialQuote?.mvr ?? shippingFeeUsd * CURRENCY_RATES.MVR;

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
      if (!addressId) {
        setCheckoutError("Add a delivery address in Account Information before creating a shipment.");
        return;
      }
      if (shippingFeeUsd <= 0) {
        setCheckoutError("Select at least one package to calculate the shipping fee.");
        return;
      }
      try {
        const res = await apiFetch<{
          shipmentId?: string;
          shipmentNo?: string;
          trackingCode?: string;
          invoiceNo?: string;
        }>("/customer/shipments/checkout", {
          method: "POST",
          body: JSON.stringify({
            addressId,
            packageIds: selectedIds,
            courier: effectiveCourier,
            shippingFeeUsd: Number(shippingFeeUsd.toFixed(2)),
          }),
        });
        setCheckedOutCode(res.trackingCode || res.shipmentNo || "CREATED");
        setPackages((prev) =>
          (prev ?? []).map((p) =>
            selectedIds.includes(p.id)
              ? { ...p, status: "SHIP_REQUESTED" as WarehousePackage["status"] }
              : p
          )
        );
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
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />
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
          {packageError ? (
            <DashboardErrorState
              title="Warehouse packages could not be loaded"
              onRetry={retry}
            />
          ) : !isDemo && packages === null ? (
            <ListSkeleton rows={3} />
          ) : packageList.length === 0 ? (
            <DashboardEmptyState
              icon={PackageOpen}
              title="No packages in your warehouse yet"
              description="Packages show up here once they arrive at our Indonesia hub. Use your warehouse address & Suite ID to start shipping."
            />
          ) : (
            packageList.map((pkg) => {
            const ready =
              pkg.status === "READY_TO_SEND" || pkg.status === "READY_TO_SHIP";
            const checked = selectedIds.includes(pkg.id);
            const chargeable = Math.max(pkg.actualWeightKg, pkg.volumetricWeightKg);
            const statusLabel =
              pkg.status === "SHIPPED"
                ? "Shipped"
                : pkg.status === "SHIP_REQUESTED"
                ? "Request to Ship"
                : pkg.status === "ACTION_REQUIRED"
                ? "Action Required"
                : pkg.status === "DISCARDED"
                ? "Discarded"
                : ready
                ? "Ready to Ship"
                : "Pending Invoice Verification";

            return (
              <label
                key={pkg.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                  !ready
                    ? "border-slate-200 bg-white"
                    : checked
                    ? "cursor-pointer border-[var(--brand-accent)] bg-[var(--brand-accent)]/5"
                    : "cursor-pointer border-slate-200 hover:border-slate-300"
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
                        {statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--dark-main)]">{pkg.description}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Received: {formatDate(pkg.receivedAt)} · Dimensions: {pkg.lengthCm}×{pkg.widthCm}×{pkg.heightCm} cm
                    </p>
                    {pkg.status === "ACTION_REQUIRED" && (pkg as { rejectReason?: string }).rejectReason && (
                      <p className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800">
                        Admin note: {(pkg as { rejectReason?: string }).rejectReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 text-right text-xs">
                  <div>
                    <p className="text-slate-500">
                      Actual {pkg.actualWeightKg} kg · Vol {pkg.volumetricWeightKg} kg
                    </p>
                    <p className="tabular-nums text-sm font-semibold text-[var(--dark-main)]">
                      {chargeable.toFixed(2)} kg
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailPkg(pkg as WarehousePackage & { photoKeys?: string[]; invoiceFileKey?: string });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="h-3 w-3 text-slate-500" />
                      View Details
                    </button>
                    {(uploadedInvoices[pkg.id] || (pkg as { invoiceFileKey?: string }).invoiceFileKey) && (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          const localUrl = uploadedInvoices[pkg.id]?.url;
                          if (localUrl) {
                            window.open(localUrl, "_blank", "noopener,noreferrer");
                            return;
                          }
                          const key = (pkg as { invoiceFileKey?: string }).invoiceFileKey;
                          if (!key) return;
                          if (key.startsWith("http") || key.startsWith("data:") || key.startsWith("blob:")) {
                            window.open(key, "_blank", "noopener,noreferrer");
                            return;
                          }
                          try {
                            const viewUrl = await getPresignedViewUrl(key);
                            window.open(viewUrl, "_blank", "noopener,noreferrer");
                          } catch {
                            showToast("Failed to open invoice PDF.", "error");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileText className="h-3 w-3 text-slate-500" />
                        View Invoice
                      </button>
                    )}
                  </div>
                  {pkg.status === "ACTION_REQUIRED" && (
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-3.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <Upload className="h-3 w-3" />
                      {uploadingPkgId === pkg.id
                        ? "Uploading..."
                        : (pkg as { invoiceFileKey?: string }).invoiceFileKey || uploadedInvoices[pkg.id]
                        ? "Re-upload Invoice"
                        : "Upload Invoice"}
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        className="hidden"
                        disabled={uploadingPkgId === pkg.id}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          if (file.size > 5 * 1024 * 1024) {
                            showToast("Max file size is 5MB (PDF/JPG/PNG).", "error");
                            return;
                          }
                          setUploadingPkgId(pkg.id);
                          try {
                            let fileKeyToSave = file.name;
                            const isPdf =
                              file.type === "application/pdf" ||
                              file.name.toLowerCase().endsWith(".pdf");
                            if (file.type.startsWith("image/")) {
                              fileKeyToSave = await new Promise<string>((resolve, reject) => {
                                const reader = new FileReader();
                                reader.onload = () => resolve(String(reader.result || file.name));
                                reader.onerror = () => reject(new Error("Failed reading image file."));
                                reader.readAsDataURL(file);
                              });
                            } else if (isPdf && hasAuthToken()) {
                              fileKeyToSave = await uploadPdfToPresignedUrl("INVOICE", file);
                            }
                            if (hasAuthToken()) {
                              await apiFetch(`/customer/packages/${pkg.id}/invoice`, {
                                method: "POST",
                                body: JSON.stringify({ fileKey: fileKeyToSave }),
                              });
                            }
                            setPackages((prev) =>
                              (prev ?? []).map((item) =>
                                item.id === pkg.id
                                  ? {
                                      ...item,
                                      status: "IN_REVIEW" as WarehousePackage["status"],
                                      invoiceFileKey: fileKeyToSave,
                                    }
                                  : item
                              )
                            );
                            const previewUrl = URL.createObjectURL(file);
                            setUploadedInvoices((prev) => {
                              const prevUrl = prev[pkg.id]?.url;
                              if (prevUrl && prevUrl.startsWith("blob:")) {
                                URL.revokeObjectURL(prevUrl);
                              }
                              return {
                                ...prev,
                                [pkg.id]: { name: file.name, url: previewUrl },
                              };
                            });
                            showToast(
                              `Invoice uploaded for ${pkg.packageNo}. Waiting for admin review.`,
                              "success"
                            );
                          } catch (err) {
                            showToast(
                              err instanceof Error ? err.message : "Failed to upload invoice.",
                              "error"
                            );
                          } finally {
                            setUploadingPkgId(null);
                          }
                        }}
                      />
                    </label>
                  )}
                </div>
              </label>
            );
            })
          )}
        </div>
      </div>

      {hasReadyPackage && (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-[var(--dark-main)]">
          Shipping Checkout ({selectedPackages.length > 1 ? "Consolidated" : "Single Package"})
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {addressError ? (
            <div className="sm:col-span-2">
              <DashboardErrorState
                title="Delivery addresses could not be loaded"
                onRetry={retry}
              />
            </div>
          ) : addresses === null ? (
            <div className="sm:col-span-2">
              <ListSkeleton rows={1} />
            </div>
          ) : addresses.length === 0 ? (
            <div className="sm:col-span-2 rounded-xl border border-dashed border-amber-200 bg-amber-50/50 px-4 py-3">
              <p className="text-sm font-semibold text-[var(--dark-main)]">
                No delivery address saved yet
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Add your destination address first. The courier and rate are calculated from it.
              </p>
              <Link
                href="/dashboard/account"
                className="mt-3 inline-flex rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white"
              >
                Add delivery address
              </Link>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-slate-700">
                  Delivery Address
                </label>
                <select
                  id="chk-address"
                  value={addressId}
                  onChange={(e) => selectAddress(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  {addresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.label} · {addr.city}, {addr.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="block text-xs font-medium text-slate-700">Destination</p>
                <p className="mt-1 text-sm text-[var(--dark-main)]">
                  {selectedAddress
                    ? `${selectedAddress.addressLine}, ${selectedAddress.city}, ${selectedAddress.country}`
                    : "Select a delivery address"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Shipping rate follows the country saved on this address.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-slate-700">Select Shipping Service</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {availableCouriers.map((opt) => {
              const active = effectiveCourier === opt.code;
              const q =
                totalChargeableKg > 0
                  ? calculateOfficialRate({
                      countryCode,
                      courier: opt.code,
                      weightKg: totalChargeableKg,
                      packageType: "PACKAGE",
                    })
                  : null;
              const estUsd = q?.usd ?? 0;
              const estIdr = q?.idr ?? Math.round(estUsd * CURRENCY_RATES.IDR);
              const estMvr = q?.mvr ?? estUsd * CURRENCY_RATES.MVR;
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
            disabled={selectedPackages.length === 0 || (!isDemo && !addressId)}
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
      )}

      {/* Package Detail Modal (shows Photos/Documents from Admin) */}
      {detailPkg && (
        <div
          onClick={() => setDetailPkg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--dark-main)]">
                  Package {detailPkg.packageNo}
                </h2>
                <p className="text-xs text-slate-500">{detailPkg.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailPkg(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Actual Weight</p>
                <p className="font-semibold text-[var(--dark-main)]">{detailPkg.actualWeightKg} kg</p>
              </div>
              <div>
                <p className="text-slate-400">Volumetric Weight</p>
                <p className="font-semibold text-[var(--dark-main)]">{detailPkg.volumetricWeightKg} kg</p>
              </div>
              <div>
                <p className="text-slate-400">Dimensions</p>
                <p className="font-semibold text-[var(--dark-main)]">
                  {detailPkg.lengthCm}×{detailPkg.widthCm}×{detailPkg.heightCm} cm
                </p>
              </div>
              <div>
                <p className="text-slate-400">Received Date</p>
                <p className="font-semibold text-[var(--dark-main)]">{formatDate(detailPkg.receivedAt)}</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-bold text-[var(--dark-main)]">Package Items</p>
              {!detailPkg.items || detailPkg.items.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">No items added by admin yet.</p>
              ) : (
                <div className="mt-2 overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] text-slate-500">
                      <tr>
                        <th className="px-3 py-1.5">Item</th>
                        <th className="px-3 py-1.5 text-center">Qty</th>
                        <th className="px-3 py-1.5 text-right">Amount</th>
                        <th className="px-3 py-1.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {detailPkg.items.map((it) => (
                        <tr key={it.id}>
                          <td className="px-3 py-1.5 font-medium text-[var(--dark-main)]">{it.name}</td>
                          <td className="px-3 py-1.5 text-center">{it.qty}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums">${it.amount.toFixed(2)}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums font-semibold">
                            ${(it.qty * it.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {detailPkg.missingDocsRemarks && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <p className="font-bold">Admin Remarks (Missing Documents)</p>
                <p className="mt-1">{detailPkg.missingDocsRemarks}</p>
              </div>
            )}

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-bold text-[var(--dark-main)]">
                Photos &amp; Documents (from Warehouse)
              </p>
              {!detailPkg.photoKeys || detailPkg.photoKeys.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No photos uploaded by admin yet.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {detailPkg.photoKeys.map((doc, idx) => (
                    <div
                      key={`${doc}-${idx}`}
                      className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                    >
                      {doc.startsWith("http") ||
                      doc.startsWith("data:image/") ||
                      doc.startsWith("blob:") ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={doc}
                          alt="Warehouse photo"
                          onClick={() => setPreviewImg(doc)}
                          className="h-full w-full cursor-pointer object-cover"
                        />
                      ) : (
                        <FileText className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {detailPkg.invoiceFileKey && (
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-[var(--dark-main)]">Your Uploaded Invoice</p>
                <div className="mt-2 flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  {detailPkg.invoiceFileKey.startsWith("http") ||
                  detailPkg.invoiceFileKey.startsWith("data:image/") ||
                  detailPkg.invoiceFileKey.startsWith("blob:") ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={detailPkg.invoiceFileKey}
                      alt="Uploaded invoice"
                      onClick={() => setPreviewImg(detailPkg.invoiceFileKey || null)}
                      className="h-full w-full cursor-pointer object-cover"
                    />
                  ) : (
                    <FileText className="h-5 w-5 text-emerald-600" />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Image Lightbox */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
        >
          <button
            type="button"
            onClick={() => setPreviewImg(null)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewImg}
            alt="Full preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
