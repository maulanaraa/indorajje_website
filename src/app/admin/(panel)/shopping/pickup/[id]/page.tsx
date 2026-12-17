"use client";

import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { Check, Mail, Phone, User, X } from "lucide-react";

interface PickupDetail {
  id: string;
  orderNo: string;
  customerName: string;
  suiteNo: string;
  customerEmail: string;
  customerPhone: string;
  vendor: string;
  location: string;
  status: string;
  createdAt?: string;
}

const PICKUP_STEPS = [
  { title: "Requested", pendingText: "Waiting for request" },
  { title: "Quotation Ready", pendingText: "Quotation is not ready yet!" },
  { title: "Confirmed", pendingText: "Waiting for confirmation!" },
  { title: "Picked", pendingText: "Waiting for complete" },
];

function getPickupBadge(status: string): { label: string; cls: string } {
  const s = (status || "").toUpperCase();
  if (s === "REQUESTED" || s === "SCHEDULED") {
    return { label: "REQUESTED", cls: "border-amber-400 bg-amber-50 text-amber-700" };
  }
  if (s === "CONFIRMED" || s === "PICKED UP" || s === "PICKED") {
    return {
      label: s === "PICKED UP" ? "PICKED" : s,
      cls: "border-emerald-500 bg-emerald-50 text-emerald-700",
    };
  }
  if (s === "CANCELLED" || s === "REJECTED") {
    return { label: "CANCELLED", cls: "border-rose-400 bg-rose-50 text-rose-600" };
  }
  return { label: s || "REQUESTED", cls: "border-slate-300 bg-slate-50 text-slate-700" };
}

function getPickupCompletedSteps(status: string): number {
  const s = (status || "").toUpperCase();
  if (s === "PICKED UP" || s === "PICKED") return 4;
  if (s === "CONFIRMED") return 3;
  if (s === "QUOTED") return 2;
  return 1;
}

export default function AdminPickupDetailPage() {
  const params = useParams<{ id: string }>();
  const [pickup, setPickup] = useState<PickupDetail>({
    id: params.id,
    orderNo: "PR/ID/2026001",
    customerName: "Customer",
    suiteNo: "-",
    customerEmail: "customer@indoraajje.demo",
    customerPhone: "+960 778-1000",
    vendor: "-",
    location: "-",
    status: "REQUESTED",
  });
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ pickup: PickupDetail }>(`/admin/pickups/${params.id}`)
      .then((res) => {
        if (res.pickup) {
          setPickup({
            ...res.pickup,
            status: res.pickup.status === "SCHEDULED" ? "REQUESTED" : res.pickup.status,
          });
        }
      })
      .catch(() => {});
  }, [params.id]);

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  async function handleSendQuotation(e: FormEvent) {
    e.preventDefault();
    const val = parseFloat(quoteAmount);
    if (!Number.isFinite(val) || val <= 0) return;
    setBusy(true);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/pickups/${pickup.id}/quote`, {
          method: "POST",
          body: JSON.stringify({ estimatedAmountUsd: val }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed sending quotation", "error");
        setBusy(false);
        return;
      }
    }
    setPickup((prev) => ({ ...prev, status: "CONFIRMED" }));
    setQuoteModalOpen(false);
    setQuoteAmount("");
    setBusy(false);
    showToast("Pickup quotation sent");
  }

  async function handleReject() {
    setBusy(true);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/pickups/${pickup.id}/reject`, { method: "POST" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed rejecting pickup", "error");
        setBusy(false);
        return;
      }
    }
    setPickup((prev) => ({ ...prev, status: "CANCELLED" }));
    setBusy(false);
    showToast("Pickup request rejected");
  }

  async function handleMarkPicked() {
    setBusy(true);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/pickups/${pickup.id}/complete`, { method: "POST" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed completing pickup", "error");
        setBusy(false);
        return;
      }
    }
    setPickup((prev) => ({ ...prev, status: "PICKED UP" }));
    setBusy(false);
    showToast("Pickup marked as picked");
  }

  const badge = getPickupBadge(pickup.status);
  const completedSteps = getPickupCompletedSteps(pickup.status);
  const requestedDateStr = pickup.createdAt
    ? new Date(pickup.createdAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      })
    : "-";

  return (
    <div className="space-y-6">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />

      {/* Top Header Summary Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[20px] font-bold tracking-tight text-slate-900">
              Pickup Request #: {pickup.orderNo}
            </h1>
            <span
              className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badge.cls}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              {pickup.customerName} ({pickup.suiteNo || "-"})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {pickup.customerEmail || "customer@indoraajje.demo"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[13px] text-slate-700">
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            {pickup.customerPhone || "+960 778-1000"}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {(pickup.status === "REQUESTED" || pickup.status === "SCHEDULED") && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => setQuoteModalOpen(true)}
                className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition disabled:opacity-60 cursor-pointer"
              >
                Send Quotation
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleReject}
                className="rounded-md bg-[#D02126] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition hover:bg-[#b51b20] disabled:opacity-60 cursor-pointer"
              >
                Reject
              </button>
            </>
          )}
          {pickup.status === "CONFIRMED" && (
            <button
              type="button"
              disabled={busy}
              onClick={handleMarkPicked}
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition disabled:opacity-60 cursor-pointer"
            >
              Mark Picked
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Pickup Request Details */}
      <div className="space-y-3">
        <h2 className="text-[18px] font-semibold text-slate-800">Pickup Request Details</h2>
        <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[12px] font-medium text-slate-500">Pickup Location</p>
            <p className="mt-1 text-[14px] font-semibold text-slate-900">
              {pickup.location || "-"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-[12px] font-medium text-slate-500">Supplier</p>
              <p className="mt-1 text-[14px] font-semibold text-slate-900">
                {pickup.vendor || "-"}
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-slate-500">Supplier Contact</p>
              <p className="mt-1 text-[14px] font-semibold text-slate-900">
                {pickup.customerPhone || "-"}
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-slate-500">No. of PCS</p>
              <p className="mt-1 text-[14px] font-semibold text-slate-900">1</p>
            </div>
          </div>

          <div>
            <p className="text-[12px] font-medium text-slate-500">Est. Weight</p>
            <p className="mt-1 text-[14px] font-semibold text-slate-900">1Kg</p>
          </div>

          <div>
            <p className="text-[12px] font-medium text-slate-500">Package Details</p>
            <p className="mt-1 text-[14px] font-semibold text-slate-900">
              {pickup.orderNo} · {pickup.vendor || "Pickup package"}
            </p>
          </div>
        </div>
      </div>

      {/* Section 2: Tracking */}
      <div className="space-y-3">
        <h2 className="text-[18px] font-semibold text-slate-800">Tracking</h2>
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div className="space-y-0">
            {PICKUP_STEPS.map((step, idx) => {
              const done = idx < completedSteps;
              const isLast = idx === PICKUP_STEPS.length - 1;
              let subtitle = step.pendingText;
              let timeLabel = "";
              if (idx === 0) {
                subtitle = `Requested by ${pickup.customerName}`;
                timeLabel = requestedDateStr;
              } else if (done && idx === 1) {
                subtitle = "Quotation ready by Admin";
              } else if (done) {
                subtitle = `${step.title} completed`;
              }

              return (
                <div key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
                  {!isLast && (
                    <span
                      className={`absolute left-[11px] top-7 bottom-1 w-[2px] ${
                        done ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    />
                  )}
                  <div className="relative z-10 mt-0.5 shrink-0">
                    {done ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </span>
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-400 bg-white">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-slate-900">{step.title}</p>
                    <p className="mt-0.5 text-[12px] text-slate-400">{subtitle}</p>
                    {timeLabel && <p className="text-[12px] text-slate-400">{timeLabel}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal: Quotation for Pickup Request */}
      {quoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-slate-900">
                Quotation for Pickup Request
              </h3>
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSendQuotation} className="mt-5 space-y-5">
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="Estimated Amount (in USD) *"
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-[14px] text-slate-900 placeholder:text-slate-400 focus:border-[var(--brand-accent)] focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!quoteAmount || busy}
                  className="rounded-md bg-[var(--brand-accent)] px-5 py-2 text-[13px] font-medium text-white disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
