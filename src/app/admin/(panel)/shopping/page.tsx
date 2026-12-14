"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_SHOPPING } from "@/data/mock-admin";
import {
  ChevronDown,
  Copy,
  Eye,
  Filter,
  PackageCheck,
  PackageOpen,
  PlaneTakeoff,
} from "lucide-react";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "REJECTED", label: "Cancelled" },
  { value: "PENDING_QUOTE", label: "Requested" },
  { value: "QUOTED", label: "Quoted" },
  { value: "INVOICED", label: "Invoiced" },
  { value: "CONFIRMED", label: "Quotation Confirmed" },
  { value: "PAID", label: "Paid" },
  { value: "PURCHASED", label: "Order Placed" },
  { value: "IN_WAREHOUSE", label: "Completed" },
];

function formatDateAndTime(iso?: string, fallbackDate?: string, fallbackTime?: string) {
  if (!iso) {
    return { date: fallbackDate || "-", time: fallbackTime || "-" };
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { date: fallbackDate || iso, time: fallbackTime || "-" };
  }
  return {
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
  };
}

function getShoppingStatusMeta(status: string): { label: string; cls: string } {
  const s = (status || "").toUpperCase();
  if (s === "PENDING_QUOTE" || s === "REQUESTED") {
    return {
      label: "REQUESTED",
      cls: "border-amber-400 bg-amber-50 text-amber-700",
    };
  }
  if (s === "QUOTED" || s === "QUOTATION READY") {
    return {
      label: "QUOTATION READY",
      cls: "border-emerald-500 bg-emerald-50 text-emerald-700",
    };
  }
  if (s === "INVOICED") {
    return {
      label: "INVOICED",
      cls: "border-purple-400 bg-purple-50 text-purple-700",
    };
  }
  if (s === "PURCHASED" || s === "ORDER PLACED") {
    return {
      label: "ORDER PLACED",
      cls: "border-purple-400 bg-purple-50 text-purple-700",
    };
  }
  if (s === "PAID" || s === "CONFIRMED" || s === "IN_WAREHOUSE" || s === "COMPLETED") {
    return {
      label: s === "IN_WAREHOUSE" ? "COMPLETED" : s,
      cls: "border-emerald-500 bg-emerald-50 text-emerald-700",
    };
  }
  if (s === "REJECTED" || s === "CANCELLED") {
    return {
      label: "CANCELLED",
      cls: "border-rose-400 bg-rose-50 text-rose-600",
    };
  }
  return {
    label: s || "REQUESTED",
    cls: "border-slate-300 bg-slate-50 text-slate-700",
  };
}

interface ShoppingRow {
  id: string;
  orderNo: string;
  requestedAt: string;
  time: string;
  customerName: string;
  suiteNo: string;
  productName: string;
  productUrl: string;
  qty: number;
  status: string;
  itemPriceUsd?: number;
  marginUsd?: number;
  totalQuoteUsd?: number;
}

const FALLBACK_SHOPPING: ShoppingRow[] = ADMIN_SHOPPING.map((r) => ({
  ...r,
  time: "-",
  productUrl: "https://www.tokopedia.com",
}));

export default function AdminShoppingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [rows, setRows] = useState<ShoppingRow[]>(FALLBACK_SHOPPING);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [filterOpen, setFilterOpen] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  async function copyValue(label: string, val: string) {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedText(`${label}: ${val}`);
      setTimeout(() => setCopiedText(null), 2000);
    } catch {}
  }

  useEffect(() => {
    if (searchParams.get("tab") === "pickup") {
      router.replace("/admin/shopping/pickup");
    }
  }, [router, searchParams]);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{
      items: Array<{
        id: string;
        orderNo: string;
        requestedAt: string;
        customerName: string;
        suiteNo: string;
        productName: string;
        productUrl: string;
        qty: number;
        status: string;
        itemPriceUsd?: number;
        marginUsd?: number;
        totalQuoteUsd?: number;
        mappedPackageId?: string;
        mappedPackageNo?: string;
        itemStatus?: string;
      }>;
    }>("/admin/shopping?limit=100")
      .then((res) => {
        if (Array.isArray(res.items)) {
          setRows(
            res.items.map((r) => {
              const dt = formatDateAndTime(r.requestedAt);
              return {
                id: r.id,
                orderNo: r.orderNo,
                requestedAt: dt.date,
                time: dt.time,
                customerName: r.customerName,
                suiteNo: r.suiteNo,
                productName: r.productName,
                productUrl: r.productUrl,
                qty: r.qty,
                status: r.status,
                itemPriceUsd: r.itemPriceUsd,
                marginUsd: r.marginUsd,
                totalQuoteUsd: r.totalQuoteUsd,
              };
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  const filtered = rows.filter((r) => statusFilter === "ALL" || r.status === statusFilter);
  const paginated = filtered.slice(0, 15);

  const pendingAcceptedCount = rows.filter((r) => r.status === "PENDING_QUOTE").length;
  const quotationConfirmedCount = rows.filter((r) => r.status === "QUOTED").length;
  const paymentPendingCount = rows.filter((r) => r.status === "PAID" || r.status === "PURCHASED").length;

  const activeFilterLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label || "All";

  return (
    <div className="space-y-5">
      {copiedText && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700">
          Copied {copiedText}
        </div>
      )}
      {/* Top 3 Stat Cards matching admin.shopme.mv/shopping */}
      <div className="grid max-w-[740px] grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[13px] font-medium text-slate-600">Pending Accepted</p>
            <p className="mt-2 text-[28px] font-bold leading-none text-slate-900">
              {pendingAcceptedCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-[#E05A47]">
            <PackageOpen className="h-6 w-6" strokeWidth={1.8} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[13px] font-medium text-slate-600">Quotation Confirmed</p>
            <p className="mt-2 text-[28px] font-bold leading-none text-slate-900">
              {quotationConfirmedCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-50 text-[#EC4899]">
            <PackageCheck className="h-6 w-6" strokeWidth={1.8} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[13px] font-medium text-slate-600">Payment Pending</p>
            <p className="mt-2 text-[28px] font-bold leading-none text-slate-900">
              {paymentPendingCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-[#8B5CF6]">
            <PlaneTakeoff className="h-6 w-6" strokeWidth={1.8} />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="relative flex items-center gap-2.5">
        <Filter className="h-4 w-4 text-slate-500" />
        <div className="relative">
          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer"
          >
            <span>Status: {activeFilterLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
          </button>
          {filterOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(opt.value);
                    setFilterOpen(false);
                  }}
                  className={`flex w-full items-center px-3.5 py-2 text-left text-[13px] hover:bg-slate-50 ${
                    statusFilter === opt.value
                      ? "bg-slate-50 font-semibold text-slate-900"
                      : "text-slate-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Shopping Requests Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-slate-200/80 bg-white text-[12px] font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Order No.</th>
                <th className="px-5 py-3.5">Requested At</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">No. of items</th>
                <th className="px-5 py-3.5 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No shopping requests found.
                  </td>
                </tr>
              ) : (
                paginated.map((row) => {
                  const badge = getShoppingStatusMeta(row.status);
                  return (
                    <tr key={row.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-slate-800">
                        <button
                          type="button"
                          onClick={() => void copyValue("Order No", row.orderNo)}
                          title="Click to copy Order No."
                          className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                        >
                          <span>{row.orderNo}</span>
                          <Copy className="h-3 w-3 text-slate-400" />
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800">{row.requestedAt}</div>
                        <div className="text-[11px] text-slate-400">{row.time}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => void copyValue("Customer", row.customerName)}
                          title="Click to copy Customer Name"
                          className="block text-left text-slate-800 hover:underline cursor-pointer"
                        >
                          {row.customerName}
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyValue("Suite ID", row.suiteNo)}
                          title="Click to copy Suite ID"
                          className="block text-left text-[11px] text-slate-400 hover:text-slate-700 hover:underline cursor-pointer"
                        >
                          {row.suiteNo}
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-800">{row.qty}</td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/shopping/${row.id}`}
                          title="View Shopping Request"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-white shadow-xs transition"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPaginator total={filtered.length} />
      </div>
    </div>
  );
}
