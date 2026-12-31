"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { AdminTableSkeletonRows } from "@/components/AdminSkeleton";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_SHOPPING } from "@/data/mock-admin";
import {
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  FileSpreadsheet,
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
  items?: Array<{ id?: string; productName: string; qty: number }>;
}

const FALLBACK_SHOPPING: ShoppingRow[] = ADMIN_SHOPPING.map((r) => ({
  ...r,
  time: "-",
  productUrl: "https://www.tokopedia.com",
}));

export default function AdminShoppingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [rows, setRows] = useState<ShoppingRow[]>(() => (hasAuthToken() ? [] : FALLBACK_SHOPPING));
  const [loading, setLoading] = useState<boolean>(() => hasAuthToken());
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [filterOpen, setFilterOpen] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("neutral");
  const [syncingSheet, setSyncingSheet] = useState(false);

  function showToast(msg: string, variant: FloatingToastVariant = "neutral") {
    setToastVariant(variant);
    setCopiedText(msg);
    setTimeout(() => setCopiedText(null), 3000);
  }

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
        items?: Array<{ id?: string; productName: string; qty: number }>;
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
                items: r.items,
              };
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const [page, setPage] = useState(1);
  const filtered = rows.filter((r) => statusFilter === "ALL" || r.status === statusFilter);
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / 15)));
  const paginated = filtered.slice((safePage - 1) * 15, safePage * 15);

  const pendingAcceptedCount = rows.filter((r) => r.status === "PENDING_QUOTE").length;
  const quotationConfirmedCount = rows.filter((r) => r.status === "QUOTED").length;
  const paymentPendingCount = rows.filter((r) => r.status === "PAID" || r.status === "PURCHASED").length;

  const activeFilterLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label || "All";

  return (
    <div className="space-y-5">
      <FloatingToast
        message={copiedText}
        variant={toastVariant}
        onClose={() => setCopiedText(null)}
      />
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

      {/* Filter Bar + Sync to Sheet */}
      <div className="relative flex flex-wrap items-center justify-between gap-2.5">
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
        <div className="flex items-center gap-2">
          <a
            href="https://docs.google.com/spreadsheets/d/1oxWWNCCg1WC5bOa5d1e3U0UrIpNIRKMCMuVx9wVcaMA/edit?gid=0#gid=0"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
            Open Sheet
          </a>
          <button
            type="button"
            disabled={syncingSheet}
            onClick={async () => {
              if (!hasAuthToken()) {
                showToast("Synced to Google Sheet (demo mode).", "success");
                return;
              }
              setSyncingSheet(true);
              try {
                const res = await apiFetch<{ ok: boolean; syncedCount: number }>(
                  "/admin/shopping/sync-sheet",
                  { method: "POST" }
                );
                showToast(`Synced ${res.syncedCount} order(s) to Google Sheet.`, "success");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Failed syncing to Google Sheet.",
                  "error"
                );
              } finally {
                setSyncingSheet(false);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            {syncingSheet ? "Syncing..." : "Sync to Sheet"}
          </button>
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
              {loading ? (
                <AdminTableSkeletonRows cols={6} rows={6} />
              ) : paginated.length === 0 ? (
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
                        <CopyableText
                          value={row.orderNo}
                          label="Order No"
                          showIcon
                          onCopied={(lbl, val) => {
                            setCopiedText(`${lbl}: ${val}`);
                            setTimeout(() => setCopiedText(null), 2000);
                          }}
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800">{row.requestedAt}</div>
                        <div className="text-[11px] text-slate-400">{row.time}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div>
                          <CopyableText
                            value={row.customerName}
                            label="Customer"
                            className="text-slate-800"
                            onCopied={(lbl, val) => {
                              setCopiedText(`${lbl}: ${val}`);
                              setTimeout(() => setCopiedText(null), 2000);
                            }}
                          />
                        </div>
                        <div>
                          <CopyableText
                            value={row.suiteNo}
                            label="Suite ID"
                            className="text-[11px] text-slate-400"
                            onCopied={(lbl, val) => {
                              setCopiedText(`${lbl}: ${val}`);
                              setTimeout(() => setCopiedText(null), 2000);
                            }}
                          />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-800">
                        {row.items && row.items.length > 1
                          ? `${row.items.length} items (×${row.qty})`
                          : row.qty}
                      </td>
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

        <AdminPaginator total={filtered.length} page={safePage} pageSize={15} onPageChange={setPage} />
      </div>
    </div>
  );
}
