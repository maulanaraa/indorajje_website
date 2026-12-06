"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { API_BASE_URL, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { DESTINATION_RATES } from "@/data/mock-rates";
import { ADMIN_CUSTOMERS, ADMIN_PACKAGES, ADMIN_SHIPMENTS, ADMIN_SHOPPING } from "@/data/mock-admin";
import { Download } from "lucide-react";

type ReportType = "revenue" | "shopping" | "packages" | "customers";

const REPORT_TABS: { key: ReportType; label: string }[] = [
  { key: "revenue", label: "Revenue Report" },
  { key: "shopping", label: "Shopping Request Report" },
  { key: "packages", label: "Packages Report" },
  { key: "customers", label: "Customers Report" },
];

export default function AdminReportsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawType = searchParams.get("type") as ReportType | null;
  const activeType: ReportType =
    rawType && REPORT_TABS.some((t) => t.key === rawType) ? rawType : "revenue";

  const [country, setCountry] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const ready = activeType === "customers" || Boolean(fromDate && toDate);

  function setType(next: ReportType) {
    router.replace(next === "revenue" ? "/admin/reports" : `/admin/reports?type=${next}`);
  }

  async function handleDownloadCsv() {
    if (!ready) return;
    if (hasAuthToken()) {
      try {
        const { accessToken } = getStoredAuth();
        const params = new URLSearchParams({ format: "csv" });
        if (country !== "All") params.set("country", country);
        if (fromDate) params.set("from", fromDate);
        if (toDate) params.set("to", toDate);
        const res = await fetch(`${API_BASE_URL}/admin/reports/${activeType}?${params.toString()}`, {
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        });
        if (res.ok) {
          const text = await res.text();
          const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `indoraajje-${activeType}-report.csv`;
          link.click();
          URL.revokeObjectURL(url);
          return;
        }
      } catch {
        // Fallback to client CSV below
      }
    }
    let csv = "";
    if (activeType === "revenue") {
      csv = [
        "ShipmentNo,Courier,Customer,Country,Status,Payment",
        ...ADMIN_SHIPMENTS.map(
          (s) => `${s.shipmentNo},${s.courier},"${s.customerName}",${s.toCountry},${s.status},${s.payment}`
        ),
      ].join("\n");
    } else if (activeType === "shopping") {
      csv = [
        "OrderNo,Customer,Suite,Product,Qty,Status",
        ...ADMIN_SHOPPING.map(
          (o) => `${o.orderNo},"${o.customerName}",${o.suiteNo},"${o.productName}",${o.qty},${o.status}`
        ),
      ].join("\n");
    } else if (activeType === "packages") {
      csv = [
        "PackageNo,Rack,TrackingNo,Customer,Suite,WeightKg,Status",
        ...ADMIN_PACKAGES.map(
          (p) => `${p.packageNo},${p.rack},${p.trackingNo},"${p.customerName}",${p.suiteNo},${p.weightKg},${p.status}`
        ),
      ].join("\n");
    } else {
      csv = [
        "SuiteNo,Name,Email,Phone,Country,Verified,Active",
        ...ADMIN_CUSTOMERS.map(
          (c) => `${c.suiteNo},"${c.name}",${c.email},${c.phone},${c.country},${c.verified},${c.active}`
        ),
      ].join("\n");
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `indoraajje-${activeType}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const activeTitle = REPORT_TABS.find((t) => t.key === activeType)?.label ?? "Revenue Report";

  return (
    <div className="space-y-5">
      {/* 4 Report Type Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {REPORT_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setType(t.key)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeType === t.key
                ? "bg-[var(--brand-accent)] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-[var(--dark-main)]">{activeTitle}</h1>

        {activeType === "customers" ? (
          <p className="mt-2 text-sm text-slate-500">
            Export the complete registered customer list with Suite IDs and verification status.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Select Suite *</label>
              <select className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none">
                <option>INDORAAJJE HUB, Indonesia</option>
              </select>
            </div>

            {activeType === "revenue" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Select To Country
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                >
                  <option value="All">All</option>
                  {DESTINATION_RATES.map((d) => (
                    <option key={d.countryCode} value={d.countryName}>
                      {d.countryName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">From Date *</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">To Date *</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            disabled={!ready}
            onClick={handleDownloadCsv}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${
              ready
                ? "bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)] cursor-pointer"
                : "cursor-not-allowed bg-slate-200 text-slate-500"
            }`}
          >
            <Download className="h-4 w-4" />
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
}
