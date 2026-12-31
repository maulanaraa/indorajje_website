"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { AdminTableSkeletonRows } from "@/components/AdminSkeleton";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import {
  ChevronDown,
  Eye,
  Filter,
  PackageCheck,
  PackageOpen,
  PlaneTakeoff,
} from "lucide-react";

interface PickupRow {
  id: string;
  orderNo: string;
  requestedAt: string;
  time: string;
  customer: string;
  suiteNo: string;
  location: string;
  supplier: string;
  status: string;
}

const STATUS_OPTIONS = [
  { value: "ALL", label: "All" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "REQUESTED", label: "Requested" },
  { value: "CONFIRMED", label: "Quotation Confirmed" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "PICKED UP", label: "Picked" },
];

function formatDateAndTime(iso?: string) {
  if (!iso) return { date: "-", time: "-" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "-", time: "-" };
  return {
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
  };
}

function getPickupStatusMeta(status: string): { label: string; cls: string } {
  const s = (status || "").toUpperCase();
  if (s === "REQUESTED" || s === "SCHEDULED") {
    return {
      label: "REQUESTED",
      cls: "border-amber-400 bg-amber-50 text-amber-700",
    };
  }
  if (s === "CONFIRMED" || s === "QUOTED" || s === "PICKED UP" || s === "PICKED") {
    return {
      label: s === "PICKED UP" ? "PICKED" : s,
      cls: "border-emerald-500 bg-emerald-50 text-emerald-700",
    };
  }
  if (s === "CANCELLED" || s === "REJECTED") {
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

export default function AdminPickupRequestsPage() {
  const [rows, setRows] = useState<PickupRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    if (!hasAuthToken()) {
      setLoading(false);
      return;
    }
    apiFetch<{
      pickups: Array<{
        id: string;
        orderNo: string;
        customerName: string;
        suiteNo?: string;
        vendor: string;
        location: string;
        status: string;
        createdAt?: string;
      }>;
    }>("/admin/pickups")
      .then((res) => {
        if (Array.isArray(res.pickups)) {
          setRows(
            res.pickups.map((p) => {
              const dt = formatDateAndTime(p.createdAt);
              return {
                id: p.id,
                orderNo: p.orderNo,
                requestedAt: dt.date,
                time: dt.time,
                customer: p.customerName,
                suiteNo: p.suiteNo || "-",
                location: p.location || "-",
                supplier: p.vendor || "-",
                status: p.status === "SCHEDULED" ? "REQUESTED" : p.status,
              };
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const [page, setPage] = useState(1);
  const filtered = rows.filter((r) => statusFilter === "ALL" || r.status.toUpperCase() === statusFilter);
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / 15)));
  const paginated = filtered.slice((safePage - 1) * 15, safePage * 15);

  const requestedCount = rows.filter((r) => r.status === "REQUESTED" || r.status === "SCHEDULED").length;
  const pendingConfCount = rows.filter((r) => r.status === "QUOTED").length;
  const confirmedCount = rows.filter((r) => r.status === "CONFIRMED").length;

  const activeFilterLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label || "All";

  return (
    <div className="space-y-5">
      {/* Top 3 Stat Cards matching admin.shopme.mv/shopping/pickup */}
      <div className="grid max-w-[740px] grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[13px] font-medium text-slate-600">Requested</p>
            <p className="mt-2 text-[28px] font-bold leading-none text-slate-900">
              {requestedCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-[#E05A47]">
            <PackageOpen className="h-6 w-6" strokeWidth={1.8} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[13px] font-medium text-slate-600">Pending Confirmation</p>
            <p className="mt-2 text-[28px] font-bold leading-none text-slate-900">
              {pendingConfCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-50 text-[#EC4899]">
            <PackageCheck className="h-6 w-6" strokeWidth={1.8} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div>
            <p className="text-[13px] font-medium text-slate-600">Quotation Confirmed</p>
            <p className="mt-2 text-[28px] font-bold leading-none text-slate-900">
              {confirmedCount}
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

      {/* Pickup Requests Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-slate-200/80 bg-white text-[12px] font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Order No.</th>
                <th className="px-5 py-3.5">Requested At</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Pickup Location</th>
                <th className="px-5 py-3.5">Supplier</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <AdminTableSkeletonRows cols={7} rows={5} />
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                    No pickup requests found.
                  </td>
                </tr>
              ) : (
                paginated.map((row) => {
                  const badge = getPickupStatusMeta(row.status);
                  return (
                    <tr key={row.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-slate-800">{row.orderNo}</td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800">{row.requestedAt}</div>
                        <div className="text-[11px] text-slate-400">{row.time}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-slate-800">{row.customer}</div>
                        <div className="text-[11px] text-slate-400">{row.suiteNo}</div>
                      </td>
                      <td className="max-w-[280px] px-5 py-3.5 text-slate-700">{row.location}</td>
                      <td className="px-5 py-3.5 text-slate-700">{row.supplier}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/shopping/pickup/${row.id}`}
                          title="View Pickup Request"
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
