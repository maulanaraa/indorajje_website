"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { INITIAL_INVOICES } from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken, uploadPdfToPresignedUrl } from "@/lib/api-client";
import { CustomerInvoice } from "@/types/dashboard";

export default function CustomerInvoicesPage() {
  const [invoices, setInvoices] = useState<CustomerInvoice[]>(INITIAL_INVOICES);
  const [proofFiles, setProofFiles] = useState<Record<string, File>>({});
  const [payingId, setPayingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ items: CustomerInvoice[] }>("/customer/invoices")
      .then((res) => {
        if (Array.isArray(res.items)) {
          setInvoices(res.items);
        }
      })
      .catch(() => {});
  }, []);

  function handleProofPick(id: string, e: ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrorMsg("Bukti transfer wajib berformat PDF (.pdf).");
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
          proofUrl = await uploadPdfToPresignedUrl("PAYMENT_PROOF", picked);
        }
        await apiFetch(`/customer/invoices/${id}/pay`, {
          method: "POST",
          body: JSON.stringify({ proofUrl }),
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
      prev.map((inv) => (inv.id === id ? { ...inv, status: "PENDING_APPROVAL" } : inv))
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold text-[var(--dark-main)]">Invoices &amp; Payments</h1>
      <p className="mt-1 text-sm text-slate-600">
        Billing history for Assisted Shopping purchases and international air freight.
      </p>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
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
            {invoices.map((inv) => (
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
                  {inv.status === "UNPAID" && (
                    <div className="inline-flex flex-wrap items-center justify-end gap-2">
                      <label className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600 hover:border-[var(--brand-accent)] cursor-pointer">
                        {proofFiles[inv.id] ? proofFiles[inv.id].name : "Attach Proof (PDF)"}
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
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
                        {payingId === inv.id ? "Sending..." : "Confirm Payment"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
