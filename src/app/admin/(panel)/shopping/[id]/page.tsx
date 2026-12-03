"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_SHOPPING, AdminShoppingRow } from "@/data/mock-admin";
import { ArrowLeft, CheckCircle2, ExternalLink, MoreVertical, X } from "lucide-react";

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
  const [req, setReq] = useState<AdminShoppingRow>(
    () => ADMIN_SHOPPING.find((r) => r.id === params.id) ?? ADMIN_SHOPPING[0]
  );

  const [unitPrice, setUnitPrice] = useState(req.itemPriceUsd ? req.itemPriceUsd / req.qty : 15);
  const [available, setAvailable] = useState(true);
  const [mapped, setMapped] = useState(false);
  const [commissionPct, setCommissionPct] = useState(8);
  const [status, setStatus] = useState<string>(req.status);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ items: AdminShoppingRow[] }>("/admin/shopping")
      .then((res) => {
        const found = res.items?.find((r) => r.id === params.id);
        if (found) {
          setReq(found);
          setStatus(found.status);
          if (found.itemPriceUsd) setUnitPrice(found.itemPriceUsd / Math.max(1, found.qty));
        }
      })
      .catch(() => {});
  }, [params.id]);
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
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#2cac66]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Shopping Requests
      </Link>

      {/* Top Header Card */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-[#05051e]">Shopping Request #: {req.orderNo}</h1>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                status === "CANCELLED"
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-[#2cac66]/40 bg-[#2cac66]/10 text-[#1c7c48]"
              }`}
            >
              {status}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            <strong className="text-[#05051e]">{req.customerName}</strong> ({req.suiteNo}) ·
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
              className="rounded-full bg-[#2cac66] hover:bg-[#259658] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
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
          <h2 className="text-sm font-bold text-[#05051e]">Links / Items</h2>
          <button
            type="button"
            onClick={() => setMapped(true)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mapped
                ? "bg-[#2cac66]/15 text-[#1c7c48]"
                : "bg-[#05051e] text-white hover:bg-[#2cac66]"
            }`}
          >
            {mapped ? "Items Mapped" : "Map Items"}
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
                  <p className="font-semibold text-[#05051e]">{req.productName}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#2cac66]">
                    View link <ExternalLink className="h-3 w-3" />
                  </span>
                </td>
                <td className="px-4 py-3.5 text-slate-600">Standard</td>
                <td className="px-4 py-3.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      available
                        ? "border-[#2cac66]/40 bg-[#2cac66]/10 text-[#1c7c48]"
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
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#05051e] hover:bg-[#2cac66] text-white cursor-pointer"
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
          <h2 className="text-sm font-bold text-[#05051e]">Pricing Summary</h2>
          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Sub Total</span>
              <span className="tabular-nums font-semibold text-[#05051e]">
                ${subTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">
                Commission ({commissionPct}%){" "}
                <button
                  type="button"
                  onClick={() => setCommissionPct((p) => (p === 8 ? 10 : 8))}
                  className="ml-1 font-semibold text-[#2cac66] underline cursor-pointer"
                >
                  Edit
                </button>
              </span>
              <span className="tabular-nums font-semibold text-[#05051e]">
                ${commission.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">GST (8%)</span>
              <span className="tabular-nums font-semibold text-[#05051e]">${gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2.5 text-sm">
              <span className="font-bold text-[#05051e]">Total (USD)</span>
              <span className="tabular-nums font-bold text-[#2cac66]">${totalUsd.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#05051e]">Tracking Timeline</h2>
          <ol className="mt-4 space-y-2.5 text-xs">
            {QUOTE_STEPS.map((step, idx) => {
              const activeLimit = status === "QUOTATION CONFIRMED" ? 2 : 0;
              const done = status !== "CANCELLED" && idx <= activeLimit;
              return (
                <li key={step} className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-4 w-4 ${done ? "text-[#2cac66]" : "text-slate-300"}`}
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

      {/* Action Logs Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#05051e]">Action Logs</h3>
          <button
            type="button"
            onClick={() =>
              setLogs((prev) => [
                { id: `al-${prev.length + 1}`, text: "Quotation checked by Admin", at: "Just now" },
                ...prev,
              ])
            }
            className="rounded-full bg-[#2cac66] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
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

      {/* Update Item/Link Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#05051e]">Update Item/Link</h3>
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
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#2cac66] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">Unit price in dollar ($)</p>
              </div>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#2cac66]"
                />
                Available?
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="rounded-full bg-[#2cac66] px-5 py-2 font-semibold text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
