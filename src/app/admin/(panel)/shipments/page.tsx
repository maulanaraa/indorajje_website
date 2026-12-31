"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Fragment, useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast } from "@/components/FloatingToast";
import { CustomerSearchSelect } from "@/components/CustomerSearchSelect";
import { AdminTableSkeletonRows } from "@/components/AdminSkeleton";
import { apiFetch, hasAuthToken, getStoredAuth, API_BASE_URL } from "@/lib/api-client";
import {
  ADMIN_CUSTOMERS,
  ADMIN_PACKAGES,
  ADMIN_SHIPMENTS,
  AdminShipmentRow,
} from "@/data/mock-admin";
import { DESTINATION_RATES } from "@/data/mock-rates";
import { OFFICIAL_COUNTRIES } from "@/lib/calculate-rate";
import { CourierCode, SERVICE_TIER_LABELS } from "@/types/logistics";
import {
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  Filter,
  HeartHandshake,
  PackageCheck,
  Pencil,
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
  const searchParams = useSearchParams();
  const [shipments, setShipments] = useState<ExtendedShipmentRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [customers, setCustomers] = useState<Array<{ id: string; name: string; suiteNo: string }>>(ADMIN_CUSTOMERS);
  const [exportsList, setExportsList] = useState<ExportBatchRow[]>([]);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creatingShipment, setCreatingShipment] = useState(false);

  function handleCopied(lbl: string | undefined, val: string) {
    setCopiedToast(`Copied ${lbl || "Value"}: ${val}`);
    setTimeout(() => setCopiedToast(null), 2500);
  }

  const tab: "shipments" | "export" =
    searchParams.get("tab") === "export" ? "export" : "shipments";

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [exportDateFilter, setExportDateFilter] = useState("");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [gooritaModal, setGooritaModal] = useState<ExtendedShipmentRow | null>(null);
  const [checkpointNote, setCheckpointNote] = useState("Customs Cleared — Arrived Destination Hub");

  const [createOpen, setCreateOpen] = useState(false);
  const [newCustomerId, setNewCustomerId] = useState("");
  const [newCourier, setNewCourier] = useState<CourierCode | "">("");
  const [newCountry, setNewCountry] = useState("");

  const [createExportOpen, setCreateExportOpen] = useState(false);
  const [newBoxCount, setNewBoxCount] = useState("1");
  const [newMawb, setNewMawb] = useState("126-99012411");
  const [editingMawb, setEditingMawb] = useState<{
    id: string;
    serial: string;
    mawb: string;
  } | null>(null);
  const [viewExport, setViewExport] = useState<ExportBatchRow | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) {
      setShipments(ADMIN_SHIPMENTS);
      setExportsList(INITIAL_EXPORTS);
      setLoading(false);
      return;
    }
    const shipmentsReq = apiFetch<{
      shipments?: Array<{
        id: string;
        shipmentNo: string;
        trackingCode: string;
        courier: CourierCode;
        courierAwb: string;
        customerName: string;
        suiteNo: string;
        toCountry: string;
        createdAt: string;
        status: string;
        packagesCount: number;
        payment: string;
      }>;
    }>("/admin/shipments")
      .then((res) => {
        if (Array.isArray(res.shipments)) {
          setShipments(
            res.shipments.map((s) => ({
              id: s.id,
              shipmentNo: s.shipmentNo,
              courier: s.courier,
              trackingNo: s.courierAwb || s.trackingCode,
              customerName: s.customerName,
              suiteNo: s.suiteNo,
              toCountry: s.toCountry,
              createdAt: new Date(s.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              status: s.status.replace(/_/g, " ") as ExtendedShipmentStatus,
              packagesCount: s.packagesCount,
              payment: s.payment === "PAID" ? "PAID" : "UNPAID",
            }))
          );
        }
      })
      .catch(() => {});

    const exportsReq = apiFetch<{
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
        if (Array.isArray(res.exports)) {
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

    Promise.allSettled([shipmentsReq, exportsReq]).finally(() => setLoading(false));

    apiFetch<{
      customers?: Array<{ id: string; name: string; suiteNo: string }>;
    }>("/admin/customers")
      .then((res) => {
        if (Array.isArray(res.customers)) {
          setCustomers(res.customers);
        }
      })
      .catch(() => {});
  }, []);

  const [page, setPage] = useState(1);
  const [exportPage, setExportPage] = useState(1);
  const filteredShipments = shipments.filter(
    (s) => statusFilter === "ALL" || s.status === statusFilter
  );
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredShipments.length / 15)));
  const paginatedShipments = filteredShipments.slice((safePage - 1) * 15, safePage * 15);
  const safeExportPage = Math.min(exportPage, Math.max(1, Math.ceil(exportsList.length / 15)));
  const paginatedExports = exportsList.slice((safeExportPage - 1) * 15, safeExportPage * 15);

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

  async function handleCreateShipment(e: FormEvent) {
    e.preventDefault();
    if (!newCustomerId || !newCourier || !newCountry) return;
    setCreateError(null);

    if (hasAuthToken()) {
      setCreatingShipment(true);
      try {
        const res = await apiFetch<{
          id: string;
          shipmentNo: string;
          trackingCode: string;
          courier: CourierCode;
          customerName: string;
          suiteNo: string;
          toCountry: string;
          createdAt: string;
          status: string;
          packagesCount: number;
          payment: string;
        }>("/admin/shipments", {
          method: "POST",
          body: JSON.stringify({
            customerId: newCustomerId,
            courier: newCourier,
            toCountry: newCountry,
          }),
        });
        const next: ExtendedShipmentRow = {
          id: res.id,
          shipmentNo: res.shipmentNo,
          courier: res.courier,
          trackingNo: res.trackingCode,
          customerName: res.customerName,
          suiteNo: res.suiteNo,
          toCountry: res.toCountry,
          createdAt: new Date(res.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          status: res.status.replace(/_/g, " ") as ExtendedShipmentStatus,
          packagesCount: res.packagesCount ?? 0,
          payment: res.payment === "PAID" ? "PAID" : "UNPAID",
        };
        setShipments((prev) => [next, ...prev]);
        setCreateOpen(false);
        return;
      } catch (err) {
        setCreateError(err instanceof Error ? err.message : "Failed to create shipment");
        return;
      } finally {
        setCreatingShipment(false);
      }
    }

    const cust = customers.find((c) => c.id === newCustomerId) ?? customers[0];
    const seq = shipments.length + 1;
    const prefix = newCourier === "REDBOX" ? "RB" : "IDRJ";
    const next: ExtendedShipmentRow = {
      id: `as-new-${seq}`,
      shipmentNo: `${prefix}-261-${String(100 + seq).slice(-3)}`,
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
    const boxQty = Math.max(1, Math.min(20, Math.floor(Number(newBoxCount) || 1)));
    const defaultBoxes: ExportBox[] = Array.from({ length: boxQty }, (_, idx) => ({
      id: `bx-${seq}-${idx + 1}`,
      label: `Box ${idx + 1}`,
      dimensions: "0 x 0 x 0",
      volWeightKg: 0,
      massWeightKg: 0,
      shipmentCount: idx === 0 ? readyCount : 0,
    }));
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
      {tab === "shipments" ? (
        <>
          {/* Top 3 Compact Summary Cards (matching Shopme) */}
          <div className="flex flex-wrap gap-4">
            <div className="flex min-w-[205px] flex-1 sm:flex-none items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">Ship Request</p>
                <span className="mt-1 block tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {shipments.filter((s) => s.status === "SHIP REQUEST").length}
                </span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <HeartHandshake className="h-5 w-5" />
              </span>
            </div>

            <div className="flex min-w-[205px] flex-1 sm:flex-none items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">Ready to Ship</p>
                <span className="mt-1 block tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {shipments.filter((s) => s.status === "READY TO SHIP").length}
                </span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]">
                <PackageCheck className="h-5 w-5" />
              </span>
            </div>

            <div className="flex min-w-[205px] flex-1 sm:flex-none items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div>
                <p className="text-xs font-medium text-slate-500">Shipped</p>
                <span className="mt-1 block tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {shipments.filter((s) => s.status === "SHIPPED").length}
                </span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[var(--dark-main)]">
                <PlaneTakeoff className="h-5 w-5" />
              </span>
            </div>
          </div>

          {/* Filter & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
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
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-[var(--dark-main)] cursor-pointer"
                title="Clear filter"
                aria-label="Clear filter"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadUnshippedReport}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[var(--dark-main)] hover:border-slate-300 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Ship Requested Report
              </button>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Shipment
              </button>
            </div>
          </div>

          {/* Shipments Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500 whitespace-nowrap">
                  <tr>
                    <th className="w-8 px-3 py-3" />
                    <th className="px-4 py-3">Shipment No.</th>
                    <th className="px-4 py-3">Tracking No.</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Request At</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Pkgs Count</th>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {loading ? (
                    <AdminTableSkeletonRows cols={9} rows={6} />
                  ) : filteredShipments.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-10 text-center text-sm text-slate-500">
                        No shipments found.
                      </td>
                    </tr>
                  ) : null}
                  {paginatedShipments.map((sh) => {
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
                            <CopyableText
                              value={sh.shipmentNo}
                              label="Shipment No"
                              showIcon
                              onCopied={handleCopied}
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <CopyableText
                              value={sh.trackingNo}
                              label="Tracking No"
                              showIcon
                              className="font-medium text-slate-800"
                              onCopied={handleCopied}
                            />
                            <p className="text-[11px] text-slate-400">{sh.courier}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <div>
                              <CopyableText
                                value={sh.customerName}
                                label="Customer"
                                className="font-medium text-[var(--dark-main)]"
                                onCopied={handleCopied}
                              />
                            </div>
                            <div>
                              <CopyableText
                                value={sh.suiteNo}
                                label="Suite ID"
                                className="text-[11px] text-slate-400"
                                onCopied={handleCopied}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-500">{sh.createdAt}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap ${
                                sh.status === "SHIPPED" || sh.status === "READY TO SHIP"
                                  ? "border-emerald-400 bg-white text-emerald-700"
                                  : sh.status === "PENDING PAYMENT"
                                  ? "border-purple-400 bg-white text-purple-700"
                                  : "border-sky-400 bg-white text-sky-700"
                              }`}
                            >
                              {sh.status === "SHIPPED" ? "DEPARTED FROM ORIGIN" : sh.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">{sh.packagesCount}</td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
                                sh.payment === "PAID"
                                  ? "border-emerald-400 bg-white text-emerald-700"
                                  : "border-yellow-300 bg-[#fef08a] text-yellow-900"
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
                                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                                >
                                  Update
                                </button>
                              )}
                              <Link
                                href={`/admin/shipments/${sh.id}`}
                                title="View Shipment"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Link>
                              {sh.status === "SHIPPED" && (
                                <button
                                  type="button"
                                  title="Print Shipment Slip"
                                  onClick={() => window.print()}
                                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-[#f9f9ff]">
                            <td colSpan={9} className="px-6 py-4">
                              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                <table className="w-full text-left text-[11px]">
                                  <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                                    <tr>
                                      <th className="px-3 py-2">#</th>
                                      <th className="px-3 py-2">Package No.</th>
                                      <th className="px-3 py-2">Rack</th>
                                      <th className="px-3 py-2">Tracking No.</th>
                                      <th className="px-3 py-2">Received At</th>
                                      <th className="px-3 py-2">Weight</th>
                                      <th className="px-3 py-2">Vol. Weight</th>
                                      <th className="px-3 py-2 text-right">Action</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {ADMIN_PACKAGES.slice(0, sh.packagesCount).map((p, idx) => (
                                      <Fragment key={p.id}>
                                        <tr>
                                          <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                                          <td className="px-3 py-2 font-semibold text-[var(--dark-main)]">
                                            {p.packageNo}
                                          </td>
                                          <td className="px-3 py-2 text-slate-600">{p.rack}</td>
                                          <td className="px-3 py-2 text-slate-600">{p.trackingNo}</td>
                                          <td className="px-3 py-2 text-slate-500">{p.receivedAt}</td>
                                          <td className="px-3 py-2 text-slate-700">{p.weightKg} KG</td>
                                          <td className="px-3 py-2 text-slate-700">{p.volWeightKg} KG</td>
                                          <td className="px-3 py-2 text-right">
                                            <Link
                                              href={`/admin/packages/${p.id}`}
                                              className="inline-flex items-center gap-1 font-semibold text-[var(--brand-accent)] hover:underline"
                                            >
                                              <Eye className="h-3.5 w-3.5" />
                                              View Package
                                            </Link>
                                          </td>
                                        </tr>
                                        <tr className="bg-slate-50/60">
                                          <td colSpan={8} className="px-4 py-2 text-[11px] text-slate-500">
                                            Remarks: Ready for export manifest
                                          </td>
                                        </tr>
                                      </Fragment>
                                    ))}
                                  </tbody>
                                </table>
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
            <AdminPaginator total={filteredShipments.length} page={safePage} pageSize={15} onPageChange={setPage} />
          </div>
        </>
      ) : (
        /* Shipment Export */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <label className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:border-slate-300 cursor-pointer">
                <span>{exportDateFilter || "Select Date"}</span>
                <input
                  type="date"
                  value={exportDateFilter}
                  onChange={(e) => setExportDateFilter(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
              <button
                type="button"
                onClick={() => setExportDateFilter("")}
                title="Clear filter"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-[var(--dark-main)] cursor-pointer"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCreateExportOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-3.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Export
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500 whitespace-nowrap">
                <tr>
                  <th className="px-4 py-3">Serial #</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">MAWB</th>
                  <th className="px-4 py-3">Count</th>
                  <th className="px-4 py-3">Created By</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {exportsList.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                      No export batches found.
                    </td>
                  </tr>
                )}
                {paginatedExports.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#f9f9ff]">
                    <td className="px-4 py-3.5 font-semibold text-[var(--dark-main)]">{ex.serial}</td>
                    <td className="px-4 py-3.5 text-slate-600">{ex.date}</td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-700">{ex.mawb}</td>
                    <td className="px-4 py-3.5 text-slate-700">{ex.count}</td>
                    <td className="px-4 py-3.5 text-slate-600">{ex.createdBy}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
                          ex.status === "SHIPMENTS DEPARTED"
                            ? "border-emerald-400 bg-white text-emerald-700"
                            : "border-sky-400 bg-white text-sky-700"
                        }`}
                      >
                        {ex.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/shipments/export/${ex.id}`}
                          title="View Export"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        {ex.status === "EXPORT GENERATED" && (
                          <button
                            type="button"
                            title="Update MAWB"
                            onClick={() =>
                              setEditingMawb({ id: ex.id, serial: ex.serial, mawb: ex.mawb })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-[var(--brand-accent)] hover:text-[var(--dark-main)] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <AdminPaginator total={exportsList.length} page={safeExportPage} pageSize={15} onPageChange={setExportPage} />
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
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={handleCreateShipment}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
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
                <CustomerSearchSelect
                  customers={customers}
                  value={newCustomerId}
                  onChange={setNewCustomerId}
                  inputClassName="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Carrier Tier</label>
                  <select
                    value={newCourier}
                    onChange={(e) => {
                      const next = e.target.value as CourierCode | "";
                      setNewCourier(next);
                      if (next === "REDBOX") {
                        setNewCountry("Maldives");
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select carrier tier...</option>
                    <option value="DHL">{SERVICE_TIER_LABELS.DHL}</option>
                    <option value="EMS">{SERVICE_TIER_LABELS.EMS}</option>
                    <option value="REDBOX">{SERVICE_TIER_LABELS.REDBOX}</option>
                    {newCountry === "Australia" && (
                      <option value="GOORITA">Priority (Goorita)</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Destination</label>
                  <select
                    value={newCountry}
                    onChange={(e) => {
                      const next = e.target.value;
                      setNewCountry(next);
                      if (newCourier === "GOORITA" && next !== "Australia") {
                        setNewCourier("DHL");
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Select destination...</option>
                    {OFFICIAL_COUNTRIES.map((d) => (
                      <option key={d.code} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            {createError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {createError}
              </p>
            )}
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
                disabled={creatingShipment}
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {creatingShipment ? "Creating..." : "Create Shipment"}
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
              <h2 className="text-base font-bold text-[var(--dark-main)]">Create Export</h2>
              <button
                type="button"
                onClick={() => setCreateExportOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">No of Boxes *</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={newBoxCount}
                  onChange={(e) => setNewBoxCount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Note: Later you can edit no of boxes
                </p>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">MAWB Number *</label>
                <input
                  type="text"
                  required
                  value={newMawb}
                  onChange={(e) => setNewMawb(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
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
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Update MAWB */}
      {editingMawb && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const nextMawb = editingMawb.mawb.trim();
              if (!nextMawb) return;
              if (hasAuthToken()) {
                try {
                  await apiFetch(`/admin/exports/${editingMawb.id}`, {
                    method: "PUT",
                    body: JSON.stringify({ mawb: nextMawb }),
                  });
                } catch {
                  // ignore
                }
              }
              setExportsList((prev) =>
                prev.map((item) =>
                  item.id === editingMawb.id ? { ...item, mawb: nextMawb } : item
                )
              );
              setEditingMawb(null);
            }}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">
                Update MAWB ({editingMawb.serial})
              </h2>
              <button
                type="button"
                onClick={() => setEditingMawb(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="text-xs">
              <label className="mb-1 block font-medium text-slate-600">MAWB *</label>
              <input
                type="text"
                required
                value={editingMawb.mawb}
                onChange={(e) => setEditingMawb({ ...editingMawb, mawb: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMawb(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save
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
      <FloatingToast
        message={copiedToast}
        variant="neutral"
        onClose={() => setCopiedToast(null)}
      />
    </div>
  );
}
