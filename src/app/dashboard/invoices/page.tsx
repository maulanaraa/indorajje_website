"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { INITIAL_INVOICES } from "@/data/mock-dashboard";
import { apiFetch, getStoredAuth, hasAuthToken, uploadPdfToPresignedUrl } from "@/lib/api-client";
import { useDemoMode } from "@/lib/use-demo-mode";
import { DashboardEmptyState, DashboardErrorState, ListSkeleton } from "@/components/dashboard/DashboardStates";
import {
  createFreightInvoicePreviewUrl,
  generateFreightInvoicePdf,
  type FreightInvoiceData,
} from "@/lib/freight-invoice-pdf";
import { CustomerInvoice } from "@/types/dashboard";
import { Download, FileText, X } from "lucide-react";

export default function CustomerInvoicesPage() {
  const isDemo = useDemoMode();
  const [invoices, setInvoices] = useState<CustomerInvoice[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [proofFiles, setProofFiles] = useState<Record<string, File>>({});
  const [payingId, setPayingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [invoicePreview, setInvoicePreview] = useState<{
    url: string;
    data: FreightInvoiceData;
    fileName: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (invoicePreview?.url) URL.revokeObjectURL(invoicePreview.url);
    };
  }, [invoicePreview]);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{
      invoices?: Array<CustomerInvoice & { referenceId?: string }>;
      items?: Array<CustomerInvoice & { referenceId?: string }>;
    }>("/customer/invoices")
      .then((res) => {
        const list = res.invoices ?? res.items ?? [];
        setInvoices(
          list.map((item) => ({
            ...item,
            referenceNo: item.referenceNo ?? item.referenceId ?? "",
            createdAt: item.createdAt?.slice(0, 10) || "",
          }))
        );
      })
      .catch(() => setFailed(true));
  }, [reloadKey]);

  function retry() {
    setFailed(false);
    setInvoices(null);
    setReloadKey((key) => key + 1);
  }

  const invoiceList = isDemo ? INITIAL_INVOICES : invoices;

  function handleProofPick(id: string, e: ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    const isAllowed =
      file.type === "application/pdf" ||
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      lower.endsWith(".pdf") ||
      lower.endsWith(".jpg") ||
      lower.endsWith(".jpeg") ||
      lower.endsWith(".png");
    if (!isAllowed) {
      setErrorMsg("Bukti transfer harus berformat JPG, PNG, atau PDF.");
      return;
    }
    setProofFiles((prev) => ({ ...prev, [id]: file }));
  }

  async function markPaid(id: string) {
    setErrorMsg(null);
    if (hasAuthToken()) {
      setPayingId(id);
      try {
        let proofUrl = "";
        const picked = proofFiles[id];
        if (picked) {
          if (picked.type.startsWith("image/")) {
            proofUrl = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
              reader.onerror = () => resolve("");
              reader.readAsDataURL(picked);
            });
          } else {
            proofUrl = await uploadPdfToPresignedUrl("PAYMENT_PROOF", picked);
          }
        }
        await apiFetch(`/customer/invoices/${id}/pay`, {
          method: "POST",
          body: JSON.stringify({ proofFileKey: proofUrl }),
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Gagal konfirmasi pembayaran.");
        setPayingId(null);
        return;
      } finally {
        setPayingId(null);
      }
    }
    setInvoices((prev) =>
      (prev ?? []).map((inv) => (inv.id === id ? { ...inv, status: "PENDING_APPROVAL" } : inv))
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold text-[var(--dark-main)]">Invoices &amp; Payments</h1>
      <p className="mt-1 text-sm text-slate-600">
        Billing history for Assisted Shopping purchases and international air freight.
      </p>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
        <p className="font-semibold text-[var(--dark-main)]">
          Manual Bank Transfer Instructions
        </p>
        <p className="mt-1">
          Bank: <span className="font-medium">BCA (Bank Central Asia)</span> · Account Name:{" "}
          <span className="font-semibold">PT YAN TRADING AND LOGISTICS</span> · Account Number:{" "}
          <span className="font-mono font-semibold">888088821</span>
        </p>
        <p className="mt-0.5 text-slate-500">
          Transfer exact invoice amount, then upload your transfer receipt and click{" "}
          <span className="font-medium text-slate-700">I Have Paid</span> for admin verification.
        </p>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-[640px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2.5 pr-4">Invoice No.</th>
              <th className="py-2.5 pr-4">Type</th>
              <th className="py-2.5 pr-4">Reference</th>
              <th className="py-2.5 pr-4">Total</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {failed ? (
              <tr>
                <td colSpan={6} className="py-2">
                  <DashboardErrorState
                    title="Invoices could not be loaded"
                    onRetry={retry}
                  />
                </td>
              </tr>
            ) : invoiceList === null ? (
              <tr>
                <td colSpan={6} className="py-2">
                  <ListSkeleton rows={3} />
                </td>
              </tr>
            ) : invoiceList.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-2">
                  <DashboardEmptyState
                    icon={FileText}
                    title="No invoices yet"
                    description="Invoices for assisted purchases and international freight will appear here after our team issues them."
                  />
                </td>
              </tr>
            ) : (
              invoiceList.map((inv) => (
              <tr key={inv.id}>
                <td className="py-3.5 pr-4 tabular-nums text-xs font-semibold text-[var(--dark-main)]">
                  {inv.invoiceNo}
                </td>
                <td className="py-3.5 pr-4 text-xs text-slate-700">
                  {inv.type === "ASSISTED_PURCHASE" ? "Assisted Shopping" : "International Shipping"}
                </td>
                <td className="py-3.5 pr-4 tabular-nums text-xs text-slate-600">
                  {inv.referenceNo}
                </td>
                <td className="py-3.5 pr-4 tabular-nums font-semibold text-[var(--dark-main)]">
                  ${inv.amountUsd.toFixed(2)} USD
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      inv.status === "PAID"
                        ? "bg-emerald-50 text-emerald-700"
                        : inv.status === "PENDING_APPROVAL"
                        ? "bg-sky-50 text-sky-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {inv.status}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  <div className="inline-flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const user = getStoredAuth().user;
                        const d = new Date(inv.createdAt || Date.now());
                        const due = new Date(d.getTime() + 7 * 86400000);
                        const fmt = (dt: Date) =>
                          dt
                            .toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })
                            .replaceAll("/", "-");

                        const data: FreightInvoiceData = {
                          invoiceNo: inv.invoiceNo,
                          suiteNo: user?.suiteNo || "RB-1051",
                          orderDate: fmt(d),
                          invoiceDate: fmt(d),
                          dueDate: fmt(due),
                          hawbNo: inv.referenceNo,
                          billTo: {
                            name: user?.name || "IndoRaajje Customer",
                            addressLine: "Registered Suite Address",
                            cityZip: "Maldives",
                            phone: user?.phone || "-",
                          },
                          shipmentDetails: {
                            boxesCount: 1,
                            packagesConsolidated: 1,
                            declaredValueUsd: inv.amountUsd,
                            chargeableWeightKg: 1,
                          },
                          items: [
                            {
                              item: inv.type === "ASSISTED_PURCHASE" ? "Assisted Shopping" : "Freight Charge",
                              description: `Indoraajje Express — ${inv.referenceNo}`,
                              amountUsd: inv.amountUsd,
                            },
                          ],
                          totalMvrOverride: (inv as CustomerInvoice & { amountMvr?: number }).amountMvr,
                        };
                        const url = await createFreightInvoicePreviewUrl(data);
                        setInvoicePreview({
                          url,
                          data,
                          fileName: `Freight_Invoice_${inv.invoiceNo}`,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                    >
                      <FileText className="h-3 w-3" />
                      Invoice PDF
                    </button>
                    {inv.status === "UNPAID" && (
                      <>
                        <label className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600 hover:border-[var(--brand-accent)] cursor-pointer">
                          {proofFiles[inv.id] ? proofFiles[inv.id].name : "Attach Proof (IMG/PDF)"}
                          <input
                            type="file"
                            accept=".pdf,application/pdf,image/*"
                            onChange={(e) => handleProofPick(inv.id, e)}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          disabled={payingId === inv.id}
                          onClick={() => markPaid(inv.id)}
                          className="rounded-full bg-[var(--brand-accent)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                        >
                          {payingId === inv.id ? "Sending..." : "I Have Paid"}
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {invoicePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex w-full max-w-4xl flex-col rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--dark-main)]">
                  Freight Invoice — {invoicePreview.data.invoiceNo}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Cek rincian tagihan USD/MVR dan rekening transfer sebelum mengunggah bukti bayar
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => generateFreightInvoicePdf(invoicePreview.data, invoicePreview.fileName)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInvoicePreview(null)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Close
                </button>
              </div>
            </div>
            <iframe
              src={invoicePreview.url}
              title="Freight Invoice Preview"
              className="h-[74vh] w-full rounded-xl border border-slate-200 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
