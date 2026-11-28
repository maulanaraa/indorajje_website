"use client";

import { useState } from "react";
import { INITIAL_INVOICES } from "@/data/mock-dashboard";
import { CustomerInvoice } from "@/types/dashboard";

export default function CustomerInvoicesPage() {
  const [invoices, setInvoices] = useState<CustomerInvoice[]>(INITIAL_INVOICES);

  function markPaid(id: string) {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: "PENDING_APPROVAL" } : inv))
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold text-[#05051e]">Invoices &amp; Payments</h1>
      <p className="mt-1 text-sm text-slate-600">
        Billing history for Assisted Shopping purchases and international air freight.
      </p>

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
                <td className="py-3.5 pr-4 tabular-nums text-xs font-semibold text-[#05051e]">
                  {inv.invoiceNo}
                </td>
                <td className="py-3.5 pr-4 text-xs text-slate-700">
                  {inv.type === "ASSISTED_PURCHASE" ? "Assisted Shopping" : "International Shipping"}
                </td>
                <td className="py-3.5 pr-4 tabular-nums text-xs text-slate-600">
                  {inv.referenceNo}
                </td>
                <td className="py-3.5 pr-4 tabular-nums font-semibold text-[#05051e]">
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
                    <button
                      type="button"
                      onClick={() => markPaid(inv.id)}
                      className="rounded-full bg-[#2cac66] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirm Payment
                    </button>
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
