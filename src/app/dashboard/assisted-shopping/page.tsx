"use client";

import { FormEvent, useEffect, useState } from "react";
import { INITIAL_ASSISTED_REQUESTS } from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { useDemoMode } from "@/lib/use-demo-mode";
import { DashboardEmptyState, DashboardErrorState, ListSkeleton } from "@/components/dashboard/DashboardStates";
import { AssistedRequest, AssistedStatus } from "@/types/dashboard";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { Eye, Loader2, ShoppingBag, Trash2, X } from "lucide-react";

const STATUS_LABEL: Record<AssistedStatus, { text: string; cls: string }> = {
  PENDING_QUOTE: { text: "Pending Quote", cls: "bg-slate-100 text-slate-700" },
  QUOTED: { text: "Quote Ready", cls: "bg-amber-50 text-amber-800 border border-amber-200" },
  APPROVED: { text: "Quotation Approved", cls: "bg-indigo-50 text-indigo-700" },
  PAID: { text: "Paid (Purchasing)", cls: "bg-sky-50 text-sky-700" },
  PURCHASED: { text: "Purchased", cls: "bg-emerald-50 text-emerald-700" },
  IN_WAREHOUSE: { text: "In Warehouse", cls: "bg-emerald-50 text-emerald-700" },
  REJECTED: { text: "Rejected", cls: "bg-red-50 text-red-700" },
};

export default function AssistedShoppingPage() {
  const isDemo = useDemoMode();
  const [requests, setRequests] = useState<AssistedRequest[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [productName, setProductName] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [qty, setQty] = useState("1");
  const [notes, setNotes] = useState("");
  const [extraItems, setExtraItems] = useState<
    Array<{ productName: string; productUrl: string; qty: string; notes: string }>
  >([]);
  const [detailReq, setDetailReq] = useState<AssistedRequest | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  async function handleDeleteRequest(req: AssistedRequest) {
    if (!window.confirm(`Delete purchase request ${req.orderNo}?`)) return;
    setApiError(null);
    setDeletingId(req.id);
    try {
      if (hasAuthToken()) {
        await apiFetch(`/customer/assisted-shopping/${req.id}`, { method: "DELETE" });
      }
      setRequests((prev) => (prev ?? []).filter((item) => item.id !== req.id));
      if (detailReq?.id === req.id) setDetailReq(null);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to delete purchase request.");
    } finally {
      setDeletingId(null);
    }
  }

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ requests?: AssistedRequest[]; items?: AssistedRequest[] }>("/customer/assisted-shopping")
      .then((res) => {
        const list = res.requests ?? res.items ?? [];
        setRequests(
          list.map((item) => ({
            ...item,
            createdAt: item.createdAt?.slice(0, 10) || "",
          }))
        );
      })
      .catch(() => setFailed(true));
  }, [reloadKey]);

  function retry() {
    setFailed(false);
    setRequests(null);
    setReloadKey((key) => key + 1);
  }

  const requestList = isDemo ? INITIAL_ASSISTED_REQUESTS : requests;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setApiError(null);
    const parsedQty = Math.max(1, Number(qty) || 1);

    if (hasAuthToken()) {
      const allItems = [
        {
          productName: productName.trim(),
          productUrl: productUrl.trim(),
          qty: parsedQty,
          notes: notes.trim(),
        },
        ...extraItems
          .filter((ex) => ex.productName.trim() && ex.productUrl.trim())
          .map((ex) => ({
            productName: ex.productName.trim(),
            productUrl: ex.productUrl.trim(),
            qty: Math.max(1, Number(ex.qty) || 1),
            notes: ex.notes.trim(),
          })),
      ];
      const totalQty = allItems.reduce((sum, it) => sum + it.qty, 0);
      setSubmitting(true);
      try {
        const res = await apiFetch<{
          id: string;
          orderNo: string;
          productName?: string;
          qty?: number;
          status: string;
          items?: AssistedRequest["items"];
        }>("/customer/assisted-shopping", {
          method: "POST",
          body: JSON.stringify({ items: allItems }),
        });
        if (res.id) {
          setRequests((prev) => [
            {
              id: res.id,
              orderNo: res.orderNo ?? "",
              productName:
                res.productName ||
                (allItems.length > 1
                  ? `${allItems[0].productName} (+${allItems.length - 1} more items)`
                  : allItems[0].productName),
              productUrl: allItems[0].productUrl,
              qty: res.qty ?? totalQty,
              notes: allItems[0].notes,
              createdAt: new Date().toISOString().slice(0, 10),
              status: "PENDING_QUOTE",
              items: res.items ?? allItems,
            },
            ...(prev ?? []),
          ]);
        }
        setProductName("");
        setProductUrl("");
        setQty("1");
        setNotes("");
        setExtraItems([]);
        showToast(`Purchase request ${res.orderNo || ""} submitted.`, "success");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal mengirim request.";
        setApiError(msg);
        showToast(msg, "error");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const next: AssistedRequest = {
      id: `as-${Date.now()}`,
      orderNo: `AS-2026-${String((requests?.length ?? 0) + 15).padStart(3, "0")}`,
      productName: productName.trim(),
      productUrl: productUrl.trim(),
      qty: parsedQty,
      notes: notes.trim(),
      createdAt: "2026-11-26",
      status: "PENDING_QUOTE",
    };
    setRequests((prev) => [next, ...(prev ?? [])]);
    setProductName("");
    setProductUrl("");
    setQty("1");
    setNotes("");
  }

  async function handleApproveAndPay(id: string) {
    setApiError(null);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/customer/assisted-shopping/${id}/approve`, { method: "POST" });
      } catch (err) {
        setApiError(err instanceof Error ? err.message : "Gagal menyetujui quotation.");
        return;
      }
    }
    setRequests((prev) =>
      (prev ?? []).map((item) => (item.id === id ? { ...item, status: "APPROVED" as AssistedStatus } : item))
    );
  }

  return (
    <div className="space-y-6">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-[var(--dark-main)]">
          Assisted Shopping (Buy From Indonesia)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share product links and quantities. Our team will send a transparent quotation (item
          price + service fee) for your approval before purchase.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
          {apiError && (
            <div className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
              {apiError}
            </div>
          )}
          <div className="sm:col-span-2">
            <label htmlFor="as-name" className="block text-xs font-medium text-slate-700">
              Product Name
            </label>
            <input
              id="as-name"
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Batik Shirt Size L"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="as-url" className="block text-xs font-medium text-slate-700">
              Product Link (Tokopedia / Shopee / etc.)
            </label>
            <input
              id="as-url"
              type="url"
              required
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="as-qty" className="block text-xs font-medium text-slate-700">
              Quantity
            </label>
            <input
              id="as-qty"
              type="number"
              min="1"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="as-notes" className="block text-xs font-medium text-slate-700">
              Variant / Special Notes
            </label>
            <input
              id="as-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Color, size, or special instructions"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          {extraItems.map((item, idx) => (
            <div key={idx} className="sm:col-span-2 grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Additional Item #{idx + 2}</span>
                <button
                  type="button"
                  onClick={() => setExtraItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <input
                type="text"
                placeholder="Product Name"
                value={item.productName}
                onChange={(e) =>
                  setExtraItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, productName: e.target.value } : x))
                  )
                }
                className="sm:col-span-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Product Link (https://...)"
                value={item.productUrl}
                onChange={(e) =>
                  setExtraItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, productUrl: e.target.value } : x))
                  )
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="1"
                placeholder="Quantity"
                value={item.qty}
                onChange={(e) =>
                  setExtraItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, qty: e.target.value } : x))
                  )
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Variant / Special Notes"
                value={item.notes}
                onChange={(e) =>
                  setExtraItems((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, notes: e.target.value } : x))
                  )
                }
                className="sm:col-span-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ))}

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-accent)] px-6 py-2.5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? "Submitting..." : "Submit Purchase Request"}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setExtraItems((prev) => [
                  ...prev,
                  { productName: "", productUrl: "", qty: "1", notes: "" },
                ])
              }
              className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              + Add Another Item
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-[var(--dark-main)]">Requests &amp; Quotations</h2>
        <div className="mt-4 space-y-3">
          {failed ? (
            <DashboardErrorState
              title="Purchase requests could not be loaded"
              onRetry={retry}
            />
          ) : requestList === null ? (
            <ListSkeleton rows={2} />
          ) : requestList.length === 0 ? (
            <DashboardEmptyState
              icon={ShoppingBag}
              title="No purchase requests yet"
              description="Share a product link above and our team will send a quotation before buying anything."
            />
          ) : (
            requestList.map((req) => {
            const badge = STATUS_LABEL[req.status] ?? {
              text: req.status,
              cls: "bg-slate-100 text-slate-700",
            };
            return (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums text-xs font-semibold text-slate-500">
                      {req.orderNo}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>
                      {badge.text}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[var(--dark-main)]">
                    {req.productName} (×{req.qty})
                  </p>
                  {req.notes && <p className="text-xs text-slate-600">Notes: {req.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailReq(req)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Details
                  </button>
                  {(req.status === "PENDING_QUOTE" ||
                    req.status === "QUOTED" ||
                    req.status === "REJECTED") && (
                    <button
                      type="button"
                      disabled={deletingId === req.id}
                      onClick={() => handleDeleteRequest(req)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === req.id ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </div>
              </div>
            );
            })
          )}
        </div>
      </div>
      {/* Request & Quotation Detail Modal */}
      {detailReq && (
        <div
          onClick={() => setDetailReq(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--dark-main)]">
                  Request &amp; Quotation Detail
                </h2>
                <p className="text-xs text-slate-500">{detailReq.orderNo}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailReq(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <p className="text-slate-400">Product Name</p>
                <p className="font-semibold text-[var(--dark-main)]">{detailReq.productName}</p>
              </div>
              <div>
                <p className="text-slate-400">Quantity</p>
                <p className="font-semibold text-[var(--dark-main)]">{detailReq.qty}</p>
              </div>
              <div>
                <p className="text-slate-400">Status</p>
                <p className="font-semibold text-[var(--dark-main)]">
                  {(STATUS_LABEL[detailReq.status]?.text ?? detailReq.status)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Available</p>
                <p className="font-semibold text-[var(--dark-main)]">
                  {detailReq.status === "REJECTED" ? "No" : "Yes"}
                </p>
              </div>
              {detailReq.items && detailReq.items.length > 1 ? (
                <div className="col-span-2 space-y-2">
                  <p className="text-slate-400">Requested Items ({detailReq.items.length})</p>
                  <div className="space-y-2">
                    {detailReq.items.map((it, idx) => (
                      <div key={it.id ?? idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--dark-main)]">
                            {idx + 1}. {it.productName}
                          </span>
                          <span className="text-slate-600 font-medium">Qty: {it.qty}</span>
                        </div>
                        {it.notes && <p className="mt-1 text-slate-600">{it.notes}</p>}
                        {it.productUrl && (
                          <a
                            href={it.productUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-block text-[var(--brand-accent)] underline break-all"
                          >
                            {it.productUrl}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {detailReq.notes && (
                    <div className="col-span-2">
                      <p className="text-slate-400">Variant / Special Notes</p>
                      <p className="font-medium text-slate-700">{detailReq.notes}</p>
                    </div>
                  )}
                  {detailReq.productUrl && (
                    <div className="col-span-2">
                      <p className="text-slate-400">Product Link</p>
                      <a
                        href={detailReq.productUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--brand-accent)] underline break-all"
                      >
                        {detailReq.productUrl}
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
            {detailReq.totalQuoteUsd !== undefined && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
                <p className="font-bold text-[var(--dark-main)]">Quotation Summary</p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Item Price</span>
                  <span className="tabular-nums font-medium">${(detailReq.itemPriceUsd ?? 0).toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-[var(--dark-main)]">
                  <span>Total Quotation</span>
                  <span className="tabular-nums">${detailReq.totalQuoteUsd.toFixed(2)} USD</span>
                </div>
                {detailReq.status === "QUOTED" && (
                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (hasAuthToken()) {
                          try {
                            await apiFetch(`/customer/assisted-shopping/${detailReq.id}/reject`, {
                              method: "POST",
                            });
                          } catch (err) {
                            setApiError(
                              err instanceof Error ? err.message : "Failed to reject quotation."
                            );
                            return;
                          }
                        }
                        setRequests((prev) =>
                          (prev ?? []).map((item) =>
                            item.id === detailReq.id ? { ...item, status: "REJECTED" as AssistedStatus } : item
                          )
                        );
                        setDetailReq(null);
                      }}
                      className="rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await handleApproveAndPay(detailReq.id);
                        setDetailReq(null);
                      }}
                      className="rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Approve Quotation
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
