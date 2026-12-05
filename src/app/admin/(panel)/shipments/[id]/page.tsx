"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_PACKAGES, ADMIN_SHIPMENTS, AdminShipmentRow } from "@/data/mock-admin";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Lock,
  Printer,
  Unlock,
  Upload,
} from "lucide-react";

const TIMELINE_STEPS = [
  "Ship Requested",
  "Payment Pending",
  "Payment Approval Pending",
  "Payment Approved",
  "Label Generated",
  "Ready to Ship",
  "Departed from Origin",
];

export default function AdminShipmentDetailPage() {
  const params = useParams<{ id: string }>();
  const [sh, setSh] = useState<AdminShipmentRow & { invoiceId?: string }>(
    () => ADMIN_SHIPMENTS.find((s) => s.id === params.id) ?? ADMIN_SHIPMENTS[0]
  );
  const [approved, setApproved] = useState(sh.payment === "PAID");

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ items: Array<AdminShipmentRow & { invoiceId?: string }> }>("/admin/shipments")
      .then((res) => {
        const found = res.items?.find((s) => s.id === params.id);
        if (found) {
          setSh(found);
          setApproved(found.payment === "PAID");
        }
      })
      .catch(() => {});
  }, [params.id]);
  const [locked, setLocked] = useState(true);
  const [invExpanded, setInvExpanded] = useState(false);
  const [photos, setPhotos] = useState<string[]>(["shipment-scale-photo.jpg"]);
  const [logs, setLogs] = useState([
    { id: "sl-1", text: "Shipment created from consolidated packages", at: "26 Nov 2026, 09:20" },
  ]);

  const activeIdx = sh.status === "SHIPPED" ? 6 : approved ? 5 : 2;
  const linkedPackages = ADMIN_PACKAGES.slice(0, sh.packagesCount);

  return (
    <div className="space-y-5">
      <Link
        href="/admin/shipments"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[var(--brand-accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Shipments
      </Link>

      {/* Top Header Card */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-[#05051e]">Shipment #: {sh.shipmentNo}</h1>
            <span className="rounded-full border border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--brand-accent-dark)]">
              {sh.status}
            </span>
            <button
              type="button"
              onClick={() => setLocked((p) => !p)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              {locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3 text-[var(--brand-accent)]" />}
              {locked ? "Shipment is locked" : "Unlocked"}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            <strong className="text-[#05051e]">{sh.customerName}</strong> ({sh.suiteNo}) ·
            customer@example.mv
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!approved && (
            <button
              type="button"
              onClick={async () => {
                if (hasAuthToken() && sh.invoiceId) {
                  try {
                    await apiFetch(`/admin/invoices/${sh.invoiceId}/approve`, {
                      method: "POST",
                    });
                  } catch {
                    return;
                  }
                }
                setApproved(true);
              }}
              className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Approve Payment
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-full bg-[#05051e] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print Hold Label
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#05051e] hover:border-[var(--brand-accent)] cursor-pointer"
          >
            Commercial Invoice
          </button>
        </div>
      </div>

      {/* Shipment Details Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-[#05051e]">Shipment Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[11px] text-slate-400">Carrier / Mode</p>
            <p className="mt-0.5 text-xs font-semibold text-[#05051e]">
              {sh.courier} (Air Freight)
            </p>
            <p className="tabular-nums text-[11px] text-slate-500">{sh.trackingNo}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Weight / Vol. Weight</p>
            <p className="mt-0.5 text-xs font-semibold text-[#05051e]">4.5 kg / 4.2 kg</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Customs Value</p>
            <p className="mt-0.5 tabular-nums text-xs font-semibold text-[#05051e]">$120.00 USD</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Packages Count / Manifested</p>
            <p className="mt-0.5 text-xs font-semibold text-[#05051e]">
              {sh.packagesCount} Packages · {sh.status === "SHIPPED" ? "Yes" : "No"}
            </p>
          </div>
        </div>

        {/* Piece Measurements */}
        <div className="mt-5">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Weight</th>
                <th className="px-3 py-2">Volumetric Weight (LxWxH)</th>
                <th className="px-3 py-2">Label</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2.5">1</td>
                <td className="px-3 py-2.5 font-semibold">4.5 kg</td>
                <td className="px-3 py-2.5">4.2 kg (35cm x 28cm x 22cm)</td>
                <td className="px-3 py-2.5 tabular-nums">2464 - 1A</td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-full bg-[#05051e] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    Print Piece Label
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Linked Packages Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-[#05051e] mb-3">Packages ({linkedPackages.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="px-3 py-2">Package No.</th>
                <th className="px-3 py-2">Rack</th>
                <th className="px-3 py-2">Tracking No.</th>
                <th className="px-3 py-2">Weight / Vol</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {linkedPackages.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2.5 font-semibold text-[#05051e]">{p.packageNo}</td>
                  <td className="px-3 py-2.5 text-slate-600">{p.rack}</td>
                  <td className="px-3 py-2.5 text-slate-600">{p.trackingNo}</td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {p.weightKg} kg / {p.volWeightKg} kg
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/packages/${p.id}`}
                      className="font-semibold text-[var(--brand-accent)] hover:underline"
                    >
                      View Package
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoices + Shipping Address + Vertical Tracking Timeline */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-sm font-bold text-[#05051e]">Invoices</h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="w-8 px-2 py-2" />
                <th className="px-3 py-2">Invoice No.</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">GST</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <Fragment>
                <tr>
                  <td className="px-2 py-3">
                    <button
                      type="button"
                      onClick={() => setInvExpanded((p) => !p)}
                      className="rounded p-1 hover:bg-slate-100 cursor-pointer"
                    >
                      {invExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </button>
                  </td>
                  <td className="px-3 py-3 tabular-nums font-semibold">INV/ID/2026/455</td>
                  <td className="px-3 py-3 tabular-nums">$52.00</td>
                  <td className="px-3 py-3 tabular-nums">$4.25</td>
                  <td className="px-3 py-3 tabular-nums font-bold">$56.25</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        approved
                          ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                          : "border-red-200 bg-red-50 text-red-600"
                      }`}
                    >
                      {approved ? "PAID" : "UNPAID"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold text-[#05051e] hover:border-[var(--brand-accent)] cursor-pointer"
                    >
                      Print Invoice
                    </button>
                  </td>
                </tr>
                {invExpanded && (
                  <tr className="bg-[#f9f9ff]">
                    <td colSpan={7} className="px-6 py-3 text-[11px] text-slate-600">
                      <div className="flex justify-between py-1">
                        <span>International Air Freight (4.5 kg)</span>
                        <span className="font-semibold">$50.00</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span>Consolidation &amp; Handling</span>
                        <span className="font-semibold">$2.00</span>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            </tbody>
          </table>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold uppercase text-slate-500">Shipping Address</h3>
            <p className="mt-1.5 text-xs text-slate-800">
              H. Orchid Magu, {sh.toCountry} · {sh.customerName} (+960 778-9012)
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#05051e]">Tracking Timeline</h2>
          <ol className="mt-4 space-y-3 text-xs">
            {TIMELINE_STEPS.map((step, idx) => {
              const done = idx <= activeIdx;
              return (
                <li key={step} className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      done ? "text-[var(--brand-accent)]" : "text-slate-300"
                    }`}
                  />
                  <span className={done ? "font-semibold text-[#05051e]" : "text-slate-400"}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Shipment Photos + Action Logs */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#05051e]">Shipment Photos</h3>
            <button
              type="button"
              onClick={() => setPhotos((p) => [...p, `shipment-photo-${p.length + 1}.jpg`])}
              className="inline-flex items-center gap-1 rounded-full bg-[#05051e] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              <Upload className="h-3 w-3" /> Upload
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {photos.map((ph) => (
              <div
                key={ph}
                className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5"
              >
                <FileText className="h-4 w-4 text-[var(--brand-accent)]" />
                <span className="text-slate-700">{ph}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#05051e]">Action Logs</h3>
            <button
              type="button"
              onClick={() =>
                setLogs((prev) => [
                  { id: `sl-${prev.length + 1}`, text: "Payment & weight verified", at: "Just now" },
                  ...prev,
                ])
              }
              className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              Add
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {logs.map((l) => (
              <div key={l.id} className="rounded-xl border border-slate-100 bg-[#f9f9ff] p-2.5">
                <p className="font-medium text-[#05051e]">{l.text}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">{l.at}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
