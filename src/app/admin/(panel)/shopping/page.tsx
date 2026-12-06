"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ADMIN_SHOPPING, AdminShoppingRow } from "@/data/mock-admin";
import {
  CheckCircle2,
  Eye,
  Filter,
  HeartHandshake,
  PackageCheck,
  PlaneTakeoff,
  X,
  XCircle,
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
  supplierContact: string;
  pcs: number;
  estWeight: string;
  details: string;
  status: "REQUESTED" | "CONFIRMED" | "PICKED" | "CANCELLED";
}

const INITIAL_PICKUPS: PickupRow[] = [
  {
    id: "pr-1",
    orderNo: "PR/ID/2611-04",
    requestedAt: "26 Nov 2026",
    time: "09:40 AM",
    customer: "Aishath Mohamed",
    suiteNo: "SUITE RB-1042",
    location: "Tanah Abang Blok A, Jakarta",
    supplier: "Toko Batik Nusantara",
    supplierContact: "+62 812-3344-5566",
    pcs: 2,
    estWeight: "3.5 kg",
    details: "2 boxes of traditional batik shirts",
    status: "REQUESTED",
  },
];

export default function AdminShoppingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab: "shopping" | "pickup" =
    searchParams.get("tab") === "pickup" ? "pickup" : "shopping";
  const setTab = (next: "shopping" | "pickup") =>
    router.replace(next === "shopping" ? "/admin/shopping" : "/admin/shopping?tab=pickup");

  const [rows, setRows] = useState<AdminShoppingRow[]>(ADMIN_SHOPPING);
  const [pickups, setPickups] = useState<PickupRow[]>(INITIAL_PICKUPS);

  const [shoppingFilter, setShoppingFilter] = useState("ALL");
  const [pickupFilter, setPickupFilter] = useState("ALL");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [price, setPrice] = useState("45");
  const [margin, setMargin] = useState("7");
  const [viewPickup, setViewPickup] = useState<PickupRow | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ items: AdminShoppingRow[] }>("/admin/shopping")
      .then((res) => {
        if (Array.isArray(res.items)) {
          setRows(res.items);
        }
      })
      .catch(() => {});

    apiFetch<{
      pickups: Array<{
        id: string;
        orderNo: string;
        customerName: string;
        vendor: string;
        location: string;
        status: PickupRow["status"];
      }>;
    }>("/admin/pickups")
      .then((res) => {
        if (Array.isArray(res.pickups) && res.pickups.length > 0) {
          setPickups(
            res.pickups.map((p) => ({
              id: p.id,
              orderNo: p.orderNo,
              requestedAt: "Today",
              time: "-",
              customer: p.customerName,
              suiteNo: "-",
              location: p.location,
              supplier: p.vendor || "-",
              supplierContact: "-",
              pcs: 1,
              estWeight: "-",
              details: p.vendor || "-",
              status: p.status === ("PICKED UP" as string) ? "PICKED" : p.status,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const filteredShopping = rows.filter(
    (r) => shoppingFilter === "ALL" || r.status === shoppingFilter
  );
  const filteredPickups = pickups.filter(
    (p) => pickupFilter === "ALL" || p.status === pickupFilter
  );

  async function sendQuotation(id: string) {
    const itemPriceUsd = Number(price) || 0;
    const marginUsd = Number(margin) || 0;
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/shopping/${id}/quote`, {
          method: "POST",
          body: JSON.stringify({ itemPriceUsd, marginUsd }),
        });
      } catch {
        // Keep local fallback
      }
    }
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "QUOTATION CONFIRMED",
              itemPriceUsd,
              marginUsd,
            }
          : r
      )
    );
    setEditingId(null);
  }

  async function updatePickupStatus(id: string, nextStatus: PickupRow["status"]) {
    if (hasAuthToken() && nextStatus === "PICKED") {
      try {
        await apiFetch(`/admin/pickups/${id}/complete`, { method: "POST" });
      } catch {}
    }
    setPickups((prev) => prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p)));
    setViewPickup((prev) => (prev && prev.id === id ? { ...prev, status: nextStatus } : prev));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("shopping")}
          className={`rounded-full px-4 py-2 transition-colors cursor-pointer ${
            tab === "shopping"
              ? "bg-[var(--brand-accent)] text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)]"
          }`}
        >
          Shopping Request / All
        </button>
        <button
          type="button"
          onClick={() => setTab("pickup")}
          className={`rounded-full px-4 py-2 transition-colors cursor-pointer ${
            tab === "pickup"
              ? "bg-[var(--brand-accent)] text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)]"
          }`}
        >
          Pickup Request / All
        </button>
      </div>

      {/* Top 3 Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            {tab === "shopping" ? "Pending Accepted" : "Requested"}
          </p>
          <div className="mt-3 flex items-end justify-between">
            <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
              {tab === "shopping"
                ? rows.filter((r) => r.status === "SHOPPING REQUESTED").length
                : pickups.filter((p) => p.status === "REQUESTED").length}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <HeartHandshake className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            {tab === "shopping" ? "Quotation Confirmed" : "Confirmed"}
          </p>
          <div className="mt-3 flex items-end justify-between">
            <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
              {tab === "shopping"
                ? rows.filter((r) => r.status === "QUOTATION CONFIRMED").length
                : pickups.filter((p) => p.status === "CONFIRMED").length}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]">
              <PackageCheck className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            {tab === "shopping" ? "Payment Pending" : "Picked"}
          </p>
          <div className="mt-3 flex items-end justify-between">
            <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
              {tab === "shopping"
                ? rows.filter((r) => r.status === "PAYMENT PENDING").length
                : pickups.filter((p) => p.status === "PICKED").length}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-[var(--dark-main)]">
              <PlaneTakeoff className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2.5">
        <Filter className="h-4 w-4 text-slate-500" />
        {tab === "shopping" ? (
          <>
            <select
              value={shoppingFilter}
              onChange={(e) => setShoppingFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
            >
              <option value="ALL">Status: All</option>
              <option value="SHOPPING REQUESTED">Status: Requested</option>
              <option value="QUOTATION CONFIRMED">Status: Quotation Confirmed</option>
              <option value="PAYMENT PENDING">Status: Payment Pending</option>
              <option value="PURCHASED">Status: Order Placed</option>
            </select>
            {shoppingFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => setShoppingFilter("ALL")}
                className="text-slate-500 hover:text-[var(--dark-main)] cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            )}
          </>
        ) : (
          <>
            <select
              value={pickupFilter}
              onChange={(e) => setPickupFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
            >
              <option value="ALL">Status: All</option>
              <option value="REQUESTED">Status: Requested</option>
              <option value="CONFIRMED">Status: Confirmed</option>
              <option value="PICKED">Status: Picked</option>
              <option value="CANCELLED">Status: Cancelled</option>
            </select>
            {pickupFilter !== "ALL" && (
              <button
                type="button"
                onClick={() => setPickupFilter("ALL")}
                className="text-slate-500 hover:text-[var(--dark-main)] cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            )}
          </>
        )}
      </div>

      {tab === "shopping" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order No.</th>
                  <th className="px-4 py-3">Requested At</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">No. of items</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredShopping.map((row) => (
                  <tr key={row.id} className="hover:bg-[#f9f9ff]">
                    <td className="px-4 py-3.5 font-semibold text-[var(--dark-main)]">{row.orderNo}</td>
                    <td className="px-4 py-3.5 text-slate-500">{row.requestedAt}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[var(--dark-main)]">{row.customerName}</p>
                      <p className="text-[11px] text-slate-400">{row.suiteNo}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          row.status === "QUOTATION CONFIRMED"
                            ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {row.status === "QUOTATION CONFIRMED" ? "QUOTATION READY" : row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{row.qty}</td>
                    <td className="px-4 py-3.5 text-right">
                      {editingId === row.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                            placeholder="Price"
                          />
                          <input
                            type="number"
                            value={margin}
                            onChange={(e) => setMargin(e.target.value)}
                            className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                            placeholder="Fee"
                          />
                          <button
                            type="button"
                            onClick={() => sendQuotation(row.id)}
                            className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                          >
                            Send
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          {row.status === "SHOPPING REQUESTED" && (
                            <button
                              type="button"
                              onClick={() => setEditingId(row.id)}
                              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                            >
                              Quote
                            </button>
                          )}
                          <Link
                            href={`/admin/shopping/${row.id}`}
                            title="View Shopping Request"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <AdminPaginator total={filteredShopping.length} />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Order No.</th>
                <th className="px-4 py-3">Requested At</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Pickup Location</th>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPickups.map((pr) => (
                <tr key={pr.id} className="hover:bg-[#f9f9ff]">
                  <td className="px-4 py-3.5 font-semibold text-[var(--dark-main)]">{pr.orderNo}</td>
                  <td className="px-4 py-3.5">
                    <p className="text-slate-700">{pr.requestedAt}</p>
                    <p className="text-[11px] text-slate-400">{pr.time}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[var(--dark-main)]">{pr.customer}</p>
                    <p className="text-[11px] text-slate-400">{pr.suiteNo}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{pr.location}</td>
                  <td className="px-4 py-3.5 text-slate-600">{pr.supplier}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        pr.status === "PICKED" || pr.status === "CONFIRMED"
                          ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                          : pr.status === "CANCELLED"
                          ? "border-red-200 bg-red-50 text-red-600"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {pr.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      title="View Pickup Request"
                      onClick={() => setViewPickup(pr)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <AdminPaginator total={filteredPickups.length} />
        </div>
      )}

      {/* Modal: Pickup Request Detail */}
      {viewPickup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--dark-main)]">
                  Pickup Request #: {viewPickup.orderNo}
                </h2>
                <p className="text-xs text-slate-500">
                  {viewPickup.customer} ({viewPickup.suiteNo}) · {viewPickup.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewPickup(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Pickup Location</p>
                <p className="font-semibold text-[var(--dark-main)]">{viewPickup.location}</p>
              </div>
              <div>
                <p className="text-slate-400">Supplier &amp; Contact</p>
                <p className="font-semibold text-[var(--dark-main)]">{viewPickup.supplier}</p>
                <p className="text-[11px] text-slate-500">{viewPickup.supplierContact}</p>
              </div>
              <div>
                <p className="text-slate-400">No. of PCS / Est. Weight</p>
                <p className="font-semibold text-[var(--dark-main)]">
                  {viewPickup.pcs} pcs · {viewPickup.estWeight}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Package Details</p>
                <p className="font-medium text-slate-700">{viewPickup.details}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
              {viewPickup.status === "REQUESTED" && (
                <>
                  <button
                    type="button"
                    onClick={() => updatePickupStatus(viewPickup.id, "CANCELLED")}
                    className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePickupStatus(viewPickup.id, "CONFIRMED")}
                    className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Send Quotation / Confirm
                  </button>
                </>
              )}
              {viewPickup.status === "CONFIRMED" && (
                <button
                  type="button"
                  onClick={() => updatePickupStatus(viewPickup.id, "PICKED")}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Picked
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
