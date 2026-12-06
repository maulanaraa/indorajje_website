"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Fragment, useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { apiFetch, hasAuthToken, getStoredAuth, API_BASE_URL } from "@/lib/api-client";
import {
  ADMIN_CUSTOMERS,
  ADMIN_PACKAGES,
  ADMIN_SHIPMENTS,
  AdminShipmentRow,
} from "@/data/mock-admin";
import { DESTINATION_RATES } from "@/data/mock-rates";
import { CourierCode } from "@/types/logistics";
import {
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  Filter,
  HeartHandshake,
  MoreVertical,
  PackageCheck,
  PlaneTakeoff,
  Plus,
  Printer,
  X,
  XCircle,
} from "lucide-react";

type ExtendedShipmentStatus =
  | AdminShipmentRow["status"]
  | "PENDING PAYMENT APPROVAL"
  | "PAYMENT APPROVED"
  | "DISCARDED";

interface ExtendedShipmentRow extends Omit<AdminShipmentRow, "status"> {
  status: ExtendedShipmentStatus;
}

interface ExportBox {
  id: string;
  label: string;
  dimensions: string;
  volWeightKg: number;
  massWeightKg: number;
  shipmentCount: number;
}

interface ExportBatchRow {
  id: string;
  serial: string;
  date: string;
  mawb: string;
  count: number;
  createdBy: string;
  status: "EXPORT GENERATED" | "SHIPMENTS DEPARTED";
  boxes: ExportBox[];
}

const INITIAL_EXPORTS: ExportBatchRow[] = [
  {
    id: "exp-1",
    serial: "MS/ID/2611-09",
    date: "25 Nov 2026",
    mawb: "126-88412091",
    count: 14,
    createdBy: "Admin Indo",
    status: "EXPORT GENERATED",
    boxes: [
      {
        id: "bx-1",
        label: "Box 1",
        dimensions: "60 × 45 × 40 cm",
        volWeightKg: 21.6,
        massWeightKg: 19.4,
        shipmentCount: 14,
      },
    ],
  },
];

export default function AdminShipmentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [shipments, setShipments] = useState<ExtendedShipmentRow[]>(ADMIN_SHIPMENTS);
  const [exportsList, setExportsList] = useState<ExportBatchRow[]>(INITIAL_EXPORTS);

  const tab: "shipments" | "export" =
    searchParams.get("tab") === "export" ? "export" : "shipments";
  const setTab = (next: "shipments" | "export") =>
    router.replace(next === "shipments" ? "/admin/shipments" : "/admin/shipments?tab=export");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [exportDateFilter, setExportDateFilter] = useState("");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [gooritaModal, setGooritaModal] = useState<ExtendedShipmentRow | null>(null);
  const [checkpointNote, setCheckpointNote] = useState("Customs Cleared — Arrived Destination Hub");

  const [createOpen, setCreateOpen] = useState(false);
  const [newCustomerId, setNewCustomerId] = useState(ADMIN_CUSTOMERS[0].id);
  const [newCourier, setNewCourier] = useState<CourierCode>("DHL");
  const [newCountry, setNewCountry] = useState("Maldives");

  const [createExportOpen, setCreateExportOpen] = useState(false);
  const [newMawb, setNewMawb] = useState("126-99012411");
  const [viewExport, setViewExport] = useState<ExportBatchRow | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ items: ExtendedShipmentRow[] }>("/admin/shipments")
      .then((res) => {
        if (Array.isArray(res.items)) {
          setShipments(res.items);
        }
      })
      .catch(() => {});

    apiFetch<{
      exports: Array<{
        id: string;
        serial: string;
        mawb: string;
        dispatchDate: string;
        toCountry: string;
        status: ExportBatchRow["status"];
        boxes: ExportBox[];
      }>;
    }>("/admin/exports")
      .then((res) => {
        if (Array.isArray(res.exports) && res.exports.length > 0) {
          setExportsList(
            res.exports.map((ex) => ({
              id: ex.id,
              serial: ex.serial,
              date: ex.dispatchDate,
              mawb: ex.mawb,
              count: Array.isArray(ex.boxes)
                ? ex.boxes.reduce((s, b) => s + (b.shipmentCount || 0), 0)
                : 0,
              createdBy: "Admin Indo",
              status: ex.status,
              boxes: Array.isArray(ex.boxes) ? ex.boxes : [],
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const filteredShipments = shipments.filter(
    (s) => statusFilter === "ALL" || s.status === statusFilter
  );

  async function dispatchShipment(id: string) {
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/shipments/${id}/events`, {
          method: "POST",
          body: JSON.stringify({
            status: "SHIPPED",
            location: "Jakarta Gateway",
            description: "Dispatched from Tangerang warehouse",
          }),
        });
      } catch {
        // Keep local fallback
      }
    }
    setShipments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "SHIPPED" } : s))
    );
  }

  function handleDownloadUnshippedReport() {
    const unshipped = shipments.filter((s) => s.status !== "SHIPPED");
    const csv = [
      "ShipmentNo,Courier,TrackingNo,Customer,Suite,Country,Status",
      ...unshipped.map(
        (s) =>
          `${s.shipmentNo},${s.courier},${s.trackingNo},"${s.customerName}",${s.suiteNo},${s.toCountry},${s.status}`
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "indoraajje-ship-requested-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleCreateShipment(e: FormEvent) {
    e.preventDefault();
    const cust = ADMIN_CUSTOMERS.find((c) => c.id === newCustomerId) ?? ADMIN_CUSTOMERS[0];
    const seq = shipments.length + 1;
    const next: ExtendedShipmentRow = {
      id: `as-new-${seq}`,
      shipmentNo: `SHP-2611-${String(100 + seq)}`,
      courier: newCourier,
      trackingNo: `${newCourier}-${261100 + seq}`,
      customerName: cust.name,
      suiteNo: cust.suiteNo,
      toCountry: newCountry,
      createdAt: "27 Nov 2026",
      status: "READY TO SHIP",
      packagesCount: 1,
      payment: "PAID",
    };
    setShipments((prev) => [next, ...prev]);
    setCreateOpen(false);
  }

  async function handleCreateExport(e: FormEvent) {
    e.preventDefault();
    const seq = exportsList.length + 10;
    const readyCount = shipments.filter((s) => s.status === "READY TO SHIP").length || 1;
    const defaultBoxes: ExportBox[] = [
      {
        id: `bx-${seq}`,
        label: "Box 1",
        dimensions: "50 × 40 × 35 cm",
        volWeightKg: 14.0,
        massWeightKg: 12.5,
        shipmentCount: readyCount,
      },
    ];
    const mawb = newMawb.trim() || "126-00000000";
    let createdId = `exp-${seq}`;
    let createdSerial = `MS/ID/2611-${seq}`;

    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{ id: string; serial: string }>("/admin/exports", {
          method: "POST",
          body: JSON.stringify({
            mawb,
            dispatchDate: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
            toCountry: "Maldives",
            boxes: defaultBoxes,
          }),
        });
        createdId = res.id;
        createdSerial = res.serial;
      } catch {
        return;
      }
    }

    const created: ExportBatchRow = {
      id: createdId,
      serial: createdSerial,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      mawb,
      count: readyCount,
      createdBy: "Admin Indo",
      status: "EXPORT GENERATED",
      boxes: defaultBoxes,
    };
    setExportsList((prev) => [created, ...prev]);
    setCreateExportOpen(false);
  }

  async function handleDownloadBatchManifest(batch: ExportBatchRow) {
    const filename = `redbox-manifest-${batch.serial.replace(/[^a-zA-Z0-9_-]+/g, "-")}.csv`;
    if (hasAuthToken()) {
      try {
        const { accessToken } = getStoredAuth();
        const res = await fetch(`${API_BASE_URL}/admin/exports/manifest`, {
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        });
        if (res.ok) {
          const text = await res.text();
          const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = filename;
          link.click();
          URL.revokeObjectURL(url);
          return;
        }
      } catch {
        // Fallback to local Redbox-formatted CSV below
      }
    }

    const header =
      "reference_no,medium,content,quantity,amount,currency_id,length,width,height,weight,partner,receiver_identifier,receiver_type,receiver_full_name,receiver_contact_country_code,receiver_contact_number,receiver_location,receiver_address_name,receiver_postal_code\n";
    const body = shipments
      .map((s) =>
        [
          s.trackingNo || s.shipmentNo,
          "Air",
          "GENERAL GOODS",
          s.packagesCount || 1,
          "0.00",
          "Usd",
          "0",
          "0",
          "0",
          "1",
          s.courier === "REDBOX" ? "Redbox Indonesia" : s.courier,
          s.suiteNo,
          "Individual",
          s.customerName,
          "mv",
          "",
          s.toCountry,
          s.toCountry,
          "",
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleAddBoxToExport() {
    if (!viewExport) return;
    const nextIdx = viewExport.boxes.length + 1;
    const nextBox: ExportBox = {
      id: `bx-${viewExport.id}-${nextIdx}`,
      label: `Box ${nextIdx}`,
      dimensions: "45 × 35 × 30 cm",
      volWeightKg: 9.45,
      massWeightKg: 8.2,
      shipmentCount: 2,
    };
    const updated = { ...viewExport, boxes: [...viewExport.boxes, nextBox] };
    setExportsList((prev) => prev.map((ex) => (ex.id === updated.id ? updated : ex)));
    setViewExport(updated);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab("shipments")}
          className={`rounded-full px-4 py-2 transition-colors cursor-pointer ${
            tab === "shipments"
              ? "bg-[var(--brand-accent)] text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)]"
          }`}
        >
          Shipments / All
        </button>
        <button
          type="button"
          onClick={() => setTab("export")}
          className={`rounded-full px-4 py-2 transition-colors cursor-pointer ${
            tab === "export"
              ? "bg-[var(--brand-accent)] text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)]"
          }`}
        >
          Shipment / Export
        </button>
      </div>

      {tab === "shipments" ? (
        <>
          {/* Top Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Ship Request</p>
              <div className="mt-3 flex items-end justify-between">
                <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {shipments.filter((s) => s.status === "SHIP REQUEST").length + 9}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <HeartHandshake className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Ready to Ship</p>
              <div className="mt-3 flex items-end justify-between">
                <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {shipments.filter((s) => s.status === "READY TO SHIP").length}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]">
                  <PackageCheck className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Shipped</p>
              <div className="mt-3 flex items-end justify-between">
                <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {shipments.filter((s) => s.status === "SHIPPED").length + 182}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-[var(--dark-main)]">
                  <PlaneTakeoff className="h-4 w-4" />
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-[var(--dark-main)] p-4 text-white shadow-sm transition-colors hover:bg-[var(--brand-accent)] cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              <span className="text-sm font-bold">Create Shipment</span>
            </button>
          </div>

          {/* Filter & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Filter className="h-4 w-4 text-slate-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
              >
                <option value="ALL">Status: All</option>
                <option value="SHIP REQUEST">Status: Ship Request</option>
                <option value="PENDING PAYMENT">Status: Pending Payment</option>
                <option value="PENDING PAYMENT APPROVAL">Status: Pending Payment Approval</option>
                <option value="PAYMENT APPROVED">Status: Payment Approved</option>
                <option value="READY TO SHIP">Status: Ready to Ship</option>
                <option value="SHIPPED">Status: Shipped</option>
                <option value="DISCARDED">Status: Discarded</option>
              </select>
              {statusFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("ALL")}
                  className="text-slate-500 hover:text-[var(--dark-main)] cursor-pointer"
                  aria-label="Clear filter"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownloadUnshippedReport}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              Ship Requested Report
            </button>
          </div>

          {/* Shipments Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500">
                  <tr>
                    <th className="w-8 px-3 py-3" />
                    <th className="px-4 py-3">Shipment No.</th>
                    <th className="px-4 py-3">Tracking No.</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Request At</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Pkgs Count</th>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredShipments.map((sh) => {
                    const isExpanded = expandedId === sh.id;
                    return (
                      <Fragment key={sh.id}>
                        <tr className="hover:bg-[#f9f9ff]">
                          <td className="px-3 py-3.5 text-slate-400">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : sh.id)}
                              aria-label="Toggle packages"
                              className="rounded p-1 hover:bg-slate-200 cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-[var(--brand-accent)]" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-[var(--dark-main)]">
                            {sh.shipmentNo}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-slate-800">{sh.trackingNo}</p>
                            <p className="text-[11px] text-slate-400">{sh.courier}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[var(--dark-main)]">{sh.customerName}</p>
                            <p className="text-[11px] text-slate-400">{sh.suiteNo}</p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-500">{sh.createdAt}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                sh.status === "SHIPPED"
                                  ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                                  : "border-sky-200 bg-sky-50 text-sky-700"
                              }`}
                            >
                              {sh.status === "SHIPPED" ? "DEPARTED FROM ORIGIN" : sh.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">{sh.packagesCount}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                sh.payment === "PAID"
                                  ? "border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 text-[var(--brand-accent-dark)]"
                                  : "border-red-200 bg-red-50 text-red-600"
                              }`}
                            >
                              {sh.payment}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {sh.courier === "GOORITA" && (
                                <button
                                  type="button"
                                  onClick={() => setGooritaModal(sh)}
                                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                                >
                                  Update
                                </button>
                              )}
                              {sh.status !== "SHIPPED" ? (
                                <button
                                  type="button"
                                  onClick={() => dispatchShipment(sh.id)}
                                  className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                                >
                                  Dispatch
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  title="Print Shipment Slip"
                                  onClick={() => window.print()}
                                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dark-main)] text-white cursor-pointer"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <Link
                                href={`/admin/shipments/${sh.id}`}
                                title="View Shipment"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                type="button"
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 cursor-pointer"
                              >
                                <MoreVertical className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-[#f9f9ff]">
                            <td colSpan={9} className="px-8 py-3">
                              <p className="mb-2 text-[11px] font-bold uppercase text-slate-500">
                                Packages inside {sh.shipmentNo}
                              </p>
                              <div className="space-y-1.5">
                                {ADMIN_PACKAGES.slice(0, sh.packagesCount).map((p) => (
                                  <div
                                    key={p.id}
                                    className="flex flex-wrap items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[11px]"
                                  >
                                    <span className="tabular-nums font-semibold text-[var(--dark-main)]">
                                      {p.packageNo} (Rack: {p.rack})
                                    </span>
                                    <span className="text-slate-500">{p.trackingNo}</span>
                                    <span className="text-slate-700">
                                      {p.weightKg} kg / Vol: {p.volWeightKg} kg
                                    </span>
                                    <Link
                                      href={`/admin/packages/${p.id}`}
                                      className="font-semibold text-[var(--brand-accent)] hover:underline"
                                    >
                                      View Package
                                    </Link>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <AdminPaginator total={filteredShipments.length} />
          </div>
        </>
      ) : (
        /* Shipment Export */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Filter className="h-4 w-4 text-slate-500" />
              <input
                type="date"
                value={exportDateFilter}
                onChange={(e) => setExportDateFilter(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
              />
              {exportDateFilter && (
                <button
                  type="button"
                  onClick={() => setExportDateFilter("")}
                  className="text-slate-500 hover:text-[var(--dark-main)] cursor-pointer"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setCreateExportOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Export
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Serial #</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">MAWB</th>
                  <th className="px-4 py-3">Count</th>
                  <th className="px-4 py-3">Created By</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {exportsList.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#f9f9ff]">
                    <td className="px-4 py-3.5 font-semibold text-[var(--dark-main)]">{ex.serial}</td>
                    <td className="px-4 py-3.5 text-slate-600">{ex.date}</td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-700">{ex.mawb}</td>
                    <td className="px-4 py-3.5 text-slate-700">{ex.count}</td>
                    <td className="px-4 py-3.5 text-slate-600">{ex.createdBy}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-full border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                        {ex.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        title="View Export Boxes"
                        onClick={() => setViewExport(ex)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <AdminPaginator total={exportsList.length} />
          </div>
        </>
      )}

      {/* Modal: Goorita Checkpoint */}
      {gooritaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[var(--dark-main)]">
                Update Manual Goorita Send ({gooritaModal.trackingNo})
              </h3>
              <button
                type="button"
                onClick={() => setGooritaModal(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-600">Status Checkpoint</label>
                <input
                  type="text"
                  value={checkpointNote}
                  onChange={(e) => setCheckpointNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGooritaModal(null)}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setGooritaModal(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Save Checkpoint
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Shipment */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreateShipment}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Create Shipment</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Select Customer *</label>
                <select
                  value={newCustomerId}
                  onChange={(e) => setNewCustomerId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {ADMIN_CUSTOMERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.suiteNo})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Carrier Tier</label>
                  <select
                    value={newCourier}
                    onChange={(e) => setNewCourier(e.target.value as CourierCode)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="DHL">IndoRaajje Express (DHL)</option>
                    <option value="EMS">IndoRaajje Regular (EMS)</option>
                    <option value="GOORITA">IndoRaajje Priority (Goorita)</option>
                    <option value="REDBOX">Redbox (10, 20, 30)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Destination</label>
                  <select
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    {DESTINATION_RATES.map((d) => (
                      <option key={d.countryCode} value={d.countryName}>
                        {d.countryName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Create Shipment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Create Export */}
      {createExportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleCreateExport}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Create Export Batch</h2>
              <button
                type="button"
                onClick={() => setCreateExportOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-xs">
              <label className="mb-1 block font-medium text-slate-600">MAWB Number *</label>
              <input
                type="text"
                required
                value={newMawb}
                onChange={(e) => setNewMawb(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateExportOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Generate Export
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: View Export Detail (MAWB + Boxes) */}
      {viewExport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--dark-main)]">
                  Export {viewExport.serial} · MAWB {viewExport.mawb}
                </h2>
                <p className="text-xs text-slate-500">
                  {viewExport.date} · {viewExport.count} Shipments · {viewExport.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewExport(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleDownloadBatchManifest(viewExport)}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-accent)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export Manifest
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold text-[var(--dark-main)] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" /> Packing List
              </button>
              <button
                type="button"
                onClick={handleAddBoxToExport}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--dark-main)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer ml-auto"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Box
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {viewExport.boxes.map((bx) => (
                <div
                  key={bx.id}
                  className="rounded-xl border border-slate-200 bg-[#f9f9ff] p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[var(--dark-main)]">
                      <Box className="h-4 w-4 text-[var(--brand-accent)]" /> {bx.label}
                    </span>
                    <span className="rounded-full bg-[var(--brand-accent)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-accent-dark)]">
                      {bx.shipmentCount} shipments
                    </span>
                  </div>
                  <p className="mt-2 text-slate-600">Dimensions: {bx.dimensions}</p>
                  <p className="mt-0.5 text-slate-600 tabular-nums">
                    Vol: {bx.volWeightKg} kg · Mass: {bx.massWeightKg} kg
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
