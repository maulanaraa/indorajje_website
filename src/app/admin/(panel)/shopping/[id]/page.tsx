"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_PACKAGES, ADMIN_SHOPPING, AdminShoppingRow } from "@/data/mock-admin";
import { ArrowLeft, CheckCircle2, ExternalLink, MoreVertical, PackageCheck, Search, X } from "lucide-react";

const QUOTE_STEPS = [
  "Requested",
  "Quotation Ready",
  "Quotation Confirmed",
  "Invoiced",
  "Pending Payment Approval",
  "Payment Approved",
  "Order placed",
];

export default function AdminShoppingDetailPage() {
  const params = useParams<{ id: string }>();
  const [req, setReq] = useState<
    AdminShoppingRow & {
      mappedPackageId?: string;
      mappedPackageNo?: string;
      itemStatus?: string;
    }
  >(() => ADMIN_SHOPPING.find((r) => r.id === params.id) ?? ADMIN_SHOPPING[0]);

  const [unitPrice, setUnitPrice] = useState(req.itemPriceUsd ? req.itemPriceUsd / req.qty : 15);
  const [available, setAvailable] = useState(true);
  const [mapped, setMapped] = useState(false);
  const [mappedPackageId, setMappedPackageId] = useState<string | null>(null);
  const [mappedPackageNo, setMappedPackageNo] = useState<string | null>(null);
  const [itemStatus, setItemStatus] = useState<string>("APPROVED");
  const [mapDrawerOpen, setMapDrawerOpen] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchingPkg, setSearchingPkg] = useState(false);
  const [foundPkg, setFoundPkg] = useState<{
    id: string;
    packageNo: string;
    trackingNo: string;
  } | null>(null);
  const [itemChecked, setItemChecked] = useState(true);
  const [mappingBusy, setMappingBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [commissionPct, setCommissionPct] = useState(8);
  const [status, setStatus] = useState<string>(req.status);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{
      items: Array<
        AdminShoppingRow & {
          mappedPackageId?: string;
          mappedPackageNo?: string;
          itemStatus?: string;
        }
      >;
    }>("/admin/shopping")
      .then((res) => {
        const found = res.items?.find((r) => r.id === params.id);
        if (found) {
          setReq(found);
          setStatus(found.status);
          if (found.itemPriceUsd) setUnitPrice(found.itemPriceUsd / Math.max(1, found.qty));
          if (found.mappedPackageId) {
            setMapped(true);
            setMappedPackageId(found.mappedPackageId);
            setMappedPackageNo(found.mappedPackageNo || found.mappedPackageId);
          }
          if (found.itemStatus) setItemStatus(found.itemStatus);
        }
      })
      .catch(() => {});
  }, [params.id]);

  async function handleSearchPackage(e: FormEvent) {
    e.preventDefault();
    const q = trackingQuery.trim();
    if (!q) return;
    setSearchError(null);
    setFoundPkg(null);

    if (hasAuthToken()) {
      setSearchingPkg(true);
      try {
        const res = await apiFetch<{
          package: { id: string; packageNo: string; trackingNo: string };
        }>(`/admin/packages/by-tracking/${encodeURIComponent(q)}`);
        setFoundPkg(res.package);
      } catch (err) {
        setSearchError(err instanceof Error ? err.message : "Package not found");
      } finally {
        setSearchingPkg(false);
      }
      return;
    }

    const mockFound = ADMIN_PACKAGES.find(
      (p) =>
        p.trackingNo.toLowerCase() === q.toLowerCase() ||
        p.packageNo.toLowerCase() === q.toLowerCase()
    );
    if (!mockFound) {
      setSearchError("Package not found");
      return;
    }
    setFoundPkg({
      id: mockFound.id,
      packageNo: mockFound.packageNo,
      trackingNo: mockFound.trackingNo,
    });
  }

  async function handleMapConfirm() {
    if (!foundPkg || !itemChecked) return;
    if (hasAuthToken()) {
      setMappingBusy(true);
      try {
        const res = await apiFetch<{
          mappedPackageId: string;
          mappedPackageNo: string;
          itemStatus: string;
        }>(`/admin/shopping/${req.id}/map-items`, {
          method: "POST",
          body: JSON.stringify({ packageId: foundPkg.id }),
        });
        setMappedPackageId(res.mappedPackageId);
        setMappedPackageNo(res.mappedPackageNo);
        setItemStatus(res.itemStatus || "RECEIVED");
      } catch (err) {
        setSearchError(err instanceof Error ? err.message : "Failed mapping item");
        setMappingBusy(false);
        return;
      } finally {
        setMappingBusy(false);
      }
    } else {
      setMappedPackageId(foundPkg.id);
      setMappedPackageNo(foundPkg.packageNo);
      setItemStatus("RECEIVED");
    }
    setMapped(true);
    setMapDrawerOpen(false);
    setToastMsg("Items mapped successfully");
    setTimeout(() => setToastMsg(null), 3000);
  }
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [logs, setLogs] = useState([
    { id: "al-1", text: "Customer submitted shopping link", at: req.requestedAt },
  ]);

  const subTotal = unitPrice * req.qty;
  const commission = Number(((subTotal * commissionPct) / 100).toFixed(2));
  const gst = Number(((subTotal + commission) * 0.08).toFixed(2));
  const totalUsd = Number((subTotal + commission + gst).toFixed(2));

  return (
    <div className="space-y-5">
      <Link
        href="/admin/shopping"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[var(--brand-accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Shopping Requests
      </Link>

      {/* Top Header Card */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-[var(--dark-main)]">Shopping Request #: {req.orderNo}</h1>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                status === "CANCELLED"
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
              }`}
            >
              {status}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            <strong className="text-[var(--dark-main)]">{req.customerName}</strong> ({req.suiteNo}) ·
            Requested at {req.requestedAt}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {status === "SHOPPING REQUESTED" && (
            <button
              type="button"
              onClick={async () => {
                if (hasAuthToken()) {
                  try {
                    await apiFetch(`/admin/shopping/${req.id}/quote`, {
                      method: "POST",
                      body: JSON.stringify({
                        itemPriceUsd: subTotal,
                        marginUsd: commission,
                      }),
                    });
                  } catch {
                    return;
                  }
                }
                setStatus("QUOTATION CONFIRMED");
              }}
              className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Send Quotation
            </button>
          )}
          {status !== "CANCELLED" && (
            <button
              type="button"
              onClick={() => setStatus("CANCELLED")}
              className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
            >
              Reject
            </button>
          )}
        </div>
      </div>

      {/* Links / Items Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-[var(--dark-main)]">Links / Items</h2>
          <button
            type="button"
            onClick={() => {
              setSearchError(null);
              setMapDrawerOpen(true);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mapped
                ? "bg-[var(--brand-accent)]/15 text-[var(--brand-accent-dark)]"
                : "bg-[var(--dark-main)] text-white hover:bg-[var(--brand-accent)]"
            }`}
          >
            Map Items
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Item Name</th>
                <th className="px-4 py-3">Color/Size</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Unit Price</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3 text-right">Options</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-[#f9f9ff]">
                <td className="px-4 py-3.5">1</td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[var(--dark-main)]">{req.productName}</p>
                    {mapped && (
                      <span className="rounded-full bg-[var(--brand-accent)]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--brand-accent-dark)]">
                        {itemStatus}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[var(--brand-accent)]">
                      View link <ExternalLink className="h-3 w-3" />
                    </span>
                    {mapped && mappedPackageId && (
                      <Link
                        href={`/admin/packages/${mappedPackageId}`}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--dark-main)] underline hover:text-[var(--brand-accent)]"
                      >
                        <PackageCheck className="h-3 w-3 text-[var(--brand-accent)]" />
                        View Mapped Package ({mappedPackageNo || mappedPackageId})
                      </Link>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-slate-600">Standard</td>
                <td className="px-4 py-3.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      available
                        ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                        : "border-red-200 bg-red-50 text-red-600"
                    }`}
                  >
                    {available ? "YES" : "NO"}
                  </span>
                </td>
                <td className="px-4 py-3.5">{req.qty}</td>
                <td className="px-4 py-3.5 tabular-nums">${unitPrice.toFixed(2)}</td>
                <td className="px-4 py-3.5 tabular-nums font-semibold">${subTotal.toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(true)}
                    title="Update Item/Link"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dark-main)] hover:bg-[var(--brand-accent)] text-white cursor-pointer"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing Summary + Tracking Timeline */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--dark-main)]">Pricing Summary</h2>
          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Sub Total</span>
              <span className="tabular-nums font-semibold text-[var(--dark-main)]">
                ${subTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">
                Commission ({commissionPct}%){" "}
                <button
                  type="button"
                  onClick={() => setCommissionPct((p) => (p === 8 ? 10 : 8))}
                  className="ml-1 font-semibold text-[var(--brand-accent)] underline cursor-pointer"
                >
                  Edit
                </button>
              </span>
              <span className="tabular-nums font-semibold text-[var(--dark-main)]">
                ${commission.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">GST (8%)</span>
              <span className="tabular-nums font-semibold text-[var(--dark-main)]">${gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5 text-sm">
              <span className="font-bold text-[var(--dark-main)]">Total (USD)</span>
              <span className="tabular-nums font-bold text-[var(--brand-accent)]">${totalUsd.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--dark-main)]">Tracking Timeline</h2>
          <ol className="mt-4 space-y-2.5 text-xs">
            {QUOTE_STEPS.map((step, idx) => {
              const activeLimit = status === "QUOTATION CONFIRMED" ? 2 : 0;
              const done = status !== "CANCELLED" && idx <= activeLimit;
              return (
                <li key={step} className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-4 w-4 ${done ? "text-[var(--brand-accent)]" : "text-slate-300"}`}
                  />
                  <span className={done ? "font-semibold text-[var(--dark-main)]" : "text-slate-400"}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Action Logs Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--dark-main)]">Action Logs</h3>
          <button
            type="button"
            onClick={() =>
              setLogs((prev) => [
                { id: `al-${prev.length + 1}`, text: "Quotation checked by Admin", at: "Just now" },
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
              <p className="font-medium text-[var(--dark-main)]">{l.text}</p>
              <p className="mt-0.5 text-[10px] text-slate-400">{l.at}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Update Item/Link Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[var(--dark-main)]">Update Item/Link</h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700">Unit Price ($)</label>
                <input
                  type="number"
                  step="0.5"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">Unit price in dollar ($)</p>
              </div>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-accent)]"
                />
                Available?
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="rounded-full bg-[var(--brand-accent)] px-5 py-2 font-semibold text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[var(--dark-main)] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[var(--brand-accent)]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {mapDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Map Items</h2>
              <button
                type="button"
                onClick={() => setMapDrawerOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <form onSubmit={handleSearchPackage} className="space-y-2">
                <label className="block font-medium text-slate-600">
                  Search package by tracking
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    placeholder="e.g. JP8821049120 or ID20261129"
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={searchingPkg}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--dark-main)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-accent)] cursor-pointer disabled:opacity-60"
                  >
                    <Search className="h-3.5 w-3.5" />
                    {searchingPkg ? "..." : "Search"}
                  </button>
                </div>
                {searchError && <p className="text-red-600">{searchError}</p>}
              </form>

              {foundPkg && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/5 p-3.5">
                    <p className="font-bold text-[var(--dark-main)]">Package #{foundPkg.packageNo}</p>
                    <p className="mt-0.5 text-slate-600">Tracking: {foundPkg.trackingNo}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold text-[var(--dark-main)]">Shopping Items</p>
                    <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 cursor-pointer hover:border-[var(--brand-accent)]">
                      <input
                        type="checkbox"
                        checked={itemChecked}
                        onChange={(e) => setItemChecked(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[var(--brand-accent)]"
                      />
                      <div>
                        <p className="font-semibold text-[var(--dark-main)]">{req.productName}</p>
                        <p className="mt-0.5 text-slate-500">
                          Qty: {req.qty} · ${subTotal.toFixed(2)} USD
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 text-xs">
              <button
                type="button"
                onClick={() => setMapDrawerOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!foundPkg || !itemChecked || mappingBusy}
                onClick={handleMapConfirm}
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 font-semibold text-white hover:bg-[var(--brand-accent-hover)] cursor-pointer disabled:opacity-50"
              >
                {mappingBusy ? "Mapping..." : "Map"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
