"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { apiFetch, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { ADMIN_CUSTOMERS, ADMIN_PACKAGES, ADMIN_RACKS, AdminPackageRow } from "@/data/mock-admin";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  Filter,
  Info,
  MoreVertical,
  Plus,
  Printer,
  Trash2,
  Truck,
  X,
  XCircle,
} from "lucide-react";

type ExtendedPackageStatus = AdminPackageRow["status"] | "IN REVIEW" | "DISCARDED";

interface ExtendedPackageRow extends Omit<AdminPackageRow, "status"> {
  status: ExtendedPackageStatus;
  remarks?: string;
}

interface PreArrivalRow {
  id: string;
  otp: string;
  trackingNo: string;
  customer: string;
  suiteNo: string;
  vendor: string;
  description: string;
  eta: string;
  createdAt: string;
  time: string;
  status: "PENDING" | "RECEIVED";
}

interface PieceInput {
  id: string;
  weightKg: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
}

const STATUS_PILL: Record<ExtendedPackageStatus, string> = {
  "READY TO SEND": "border-emerald-400 bg-white text-emerald-700",
  "SHIP REQUESTED": "border-emerald-400 bg-white text-emerald-700",
  SHIPPED: "border-emerald-400 bg-white text-emerald-700",
  "ACTION REQUIRED": "border-red-400 bg-white text-red-700",
  "IN REVIEW": "border-slate-400 bg-white text-slate-700",
  DRAFT: "border-amber-400 bg-white text-amber-700",
  DISCARDED: "border-slate-300 bg-white text-slate-500",
};

const INITIAL_PRE_ARRIVALS: PreArrivalRow[] = [
  {
    id: "pa-1",
    otp: "OTP: 4821",
    trackingNo: "JP8821049120",
    customer: "Aishath Mohamed",
    suiteNo: "SUITE RB-1042",
    vendor: "Shopee Indonesia",
    description: "Skincare & Batik Parcel",
    eta: "27 Nov 2026",
    createdAt: "26 Nov 2026",
    time: "09:10 AM",
    status: "PENDING",
  },
  {
    id: "pa-2",
    otp: "OTP: 1934",
    trackingNo: "TLP-99201841",
    customer: "Kenji Tanaka",
    suiteNo: "SUITE RB-0988",
    vendor: "Tokopedia",
    description: "Specialty Coffee Beans (3 packs)",
    eta: "28 Nov 2026",
    createdAt: "25 Nov 2026",
    time: "04:20 PM",
    status: "PENDING",
  },
];

const INITIAL_VENDORS = ["Shopee", "Tokopedia", "Lazada", "Blibli", "JNE", "J&T Express"];

export default function AdminPackagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: "packages" | "pre_arrivals" =
    tabParam === "pre_arrivals" || tabParam === "pre-arrival" ? "pre_arrivals" : "packages";
  const setTab = (next: "packages" | "pre_arrivals") =>
    router.replace(next === "packages" ? "/admin/packages" : "/admin/packages?tab=pre_arrivals");

  const [packages, setPackages] = useState<ExtendedPackageRow[]>(ADMIN_PACKAGES);
  const [customersList, setCustomersList] = useState(
    ADMIN_CUSTOMERS.map((c) => ({ id: c.id, name: c.name, suiteNo: c.suiteNo }))
  );
  const [preArrivals, setPreArrivals] = useState<PreArrivalRow[]>(INITIAL_PRE_ARRIVALS);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paStatusFilter, setPaStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [receiveTarget, setReceiveTarget] = useState<PreArrivalRow | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [vendors, setVendors] = useState<string[]>(INITIAL_VENDORS);
  const [addingVendor, setAddingVendor] = useState(false);
  const [newVendorName, setNewVendorName] = useState("");

  const [customerId, setCustomerId] = useState(ADMIN_CUSTOMERS[0].id);
  const [rack, setRack] = useState("R-01");
  const [refTracking, setRefTracking] = useState("");
  const [vendor, setVendor] = useState(INITIAL_VENDORS[0]);
  const [pieces, setPieces] = useState<PieceInput[]>([
    { id: "pc-1", weightKg: "1.5", lengthCm: "25", widthCm: "20", heightCm: "15" },
  ]);
  const [allowCustomerItems, setAllowCustomerItems] = useState(true);
  const [invoiceReceived, setInvoiceReceived] = useState(true);
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{
      packages?: Array<{
        id: string;
        packageNo: string;
        rack: string;
        trackingNo: string;
        courierLocal: string;
        customerName: string;
        suiteNo: string;
        receivedAt: string;
        weightKg: number;
        volWeightKg: number;
        invoiceVerifyStatus: string;
        status: string;
      }>;
    }>("/admin/packages")
      .then((res) => {
        if (Array.isArray(res.packages) && res.packages.length > 0) {
          setPackages(
            res.packages.map((p) => ({
              id: p.id,
              packageNo: p.packageNo,
              rack: p.rack,
              trackingNo: p.trackingNo,
              courierLocal: p.courierLocal,
              customerName: p.customerName,
              suiteNo: p.suiteNo,
              receivedAt: new Date(p.receivedAt).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }),
              weightKg: p.weightKg,
              volWeightKg: p.volWeightKg,
              invoiceReceived: p.invoiceVerifyStatus === "APPROVED",
              status: p.status.replace(/_/g, " ") as ExtendedPackageStatus,
            }))
          );
        }
      })
      .catch(() => {});

    apiFetch<{
      customers?: Array<{ id: string; name: string; suiteNo: string }>;
    }>("/admin/customers?limit=100")
      .then((res) => {
        if (Array.isArray(res.customers) && res.customers.length > 0) {
          setCustomersList(res.customers);
          setCustomerId(res.customers[0].id);
        }
      })
      .catch(() => {});

    apiFetch<{ vendors: string[] }>("/admin/vendors")
      .then((res) => {
        if (Array.isArray(res.vendors) && res.vendors.length > 0) {
          setVendors(res.vendors);
        }
      })
      .catch(() => {});

    apiFetch<{ preArrivals: PreArrivalRow[] }>("/admin/pre-arrivals")
      .then((res) => {
        if (Array.isArray(res.preArrivals) && res.preArrivals.length > 0) {
          setPreArrivals(res.preArrivals);
        }
      })
      .catch(() => {});
  }, []);

  const totalActualWeight = pieces.reduce((sum, p) => sum + (Number(p.weightKg) || 0), 0);
  const totalVolWeight = Number(
    pieces
      .reduce(
        (sum, p) =>
          sum +
          ((Number(p.lengthCm) || 0) * (Number(p.widthCm) || 0) * (Number(p.heightCm) || 0)) / 5000,
        0
      )
      .toFixed(2)
  );

  const filtered = packages.filter((p) => statusFilter === "ALL" || p.status === statusFilter);
  const filteredPreArrivals = preArrivals.filter(
    (pa) => paStatusFilter === "ALL" || pa.status === paStatusFilter
  );

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }

  function addPieceRow() {
    setPieces((prev) => [
      ...prev,
      { id: `pc-${Date.now()}`, weightKg: "1.0", lengthCm: "20", widthCm: "20", heightCm: "10" },
    ]);
  }

  function updatePiece(id: string, field: keyof Omit<PieceInput, "id">, val: string) {
    setPieces((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: val } : p)));
  }

  async function handleAddVendor() {
    if (!newVendorName.trim()) return;
    const trimmed = newVendorName.trim();
    if (hasAuthToken()) {
      try {
        await apiFetch("/admin/vendors", {
          method: "POST",
          body: JSON.stringify({ name: trimmed }),
        });
      } catch {}
    }
    if (!vendors.includes(trimmed)) setVendors((prev) => [...prev, trimmed]);
    setVendor(trimmed);
    setNewVendorName("");
    setAddingVendor(false);
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    const cust = customersList.find((c) => c.id === customerId) ?? customersList[0];
    const tracking = refTracking.trim() || "LOCAL-NEW";
    const weight = Number(totalActualWeight.toFixed(2)) || 1;
    const firstPiece = pieces[0];
    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{ id?: string; packageNo?: string; status?: string }>(
          "/admin/packages",
          {
            method: "POST",
            body: JSON.stringify({
              suiteNo: cust.suiteNo,
              rackCode: rack,
              localTrackingNo: tracking,
              courierLocal: vendor.toUpperCase(),
              description: remarks.trim() || `${vendor} Inbound Package`,
              actualWeightKg: weight,
              lengthCm: Number(firstPiece?.lengthCm) || 0,
              widthCm: Number(firstPiece?.widthCm) || 0,
              heightCm: Number(firstPiece?.heightCm) || 0,
            }),
          }
        );
        const nextSeq = packages.length + 1;
        const created: ExtendedPackageRow = {
          id: res.id || `pkg-${nextSeq}`,
          packageNo: res.packageNo || `PKG-${nextSeq}`,
          rack,
          trackingNo: tracking,
          courierLocal: vendor.toUpperCase(),
          customerName: cust.name,
          suiteNo: cust.suiteNo,
          receivedAt: new Date().toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          weightKg: weight,
          volWeightKg: totalVolWeight,
          invoiceReceived,
          status: (res.status?.replace(/_/g, " ") || "ACTION REQUIRED") as ExtendedPackageStatus,
          remarks: remarks.trim() || undefined,
        };
        setPackages((prev) => [created, ...prev]);
        setRefTracking("");
        setRemarks("");
        setModalOpen(false);
        showToast(`Package ${created.packageNo} registered to rack ${rack}.`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to register package.");
        return;
      }
    }
    const seq = packages.length + 1;
    const next: ExtendedPackageRow = {
      id: `ap-new-${seq}`,
      packageNo: `ID2611${String(100 + seq)}`,
      rack,
      trackingNo: refTracking.trim() || "LOCAL-NEW",
      courierLocal: vendor.toUpperCase(),
      customerName: cust.name,
      suiteNo: cust.suiteNo,
      receivedAt: "27 Nov 2026, 10:30 AM",
      weightKg: Number(totalActualWeight.toFixed(2)) || 1,
      volWeightKg: totalVolWeight,
      invoiceReceived,
      status: invoiceReceived ? "READY TO SEND" : "ACTION REQUIRED",
      remarks: remarks.trim() || undefined,
    };
    setPackages([next, ...packages]);
    setRefTracking("");
    setRemarks("");
    setModalOpen(false);
    showToast(`Package ${next.packageNo} registered to rack ${rack}.`);
  }

  function handleReceivePreArrival(pa: PreArrivalRow) {
    setPreArrivals((prev) =>
      prev.map((item) => (item.id === pa.id ? { ...item, status: "RECEIVED" } : item))
    );
    const seq = packages.length + 1;
    const nextPkg: ExtendedPackageRow = {
      id: `ap-pa-${seq}`,
      packageNo: `ID2611${String(200 + seq)}`,
      rack: "R-01",
      trackingNo: pa.trackingNo,
      courierLocal: pa.vendor.toUpperCase(),
      customerName: pa.customer,
      suiteNo: pa.suiteNo,
      receivedAt: "27 Nov 2026, Just now",
      weightKg: 1.5,
      volWeightKg: 1.5,
      invoiceReceived: false,
      status: "ACTION REQUIRED",
    };
    setPackages((prev) => [nextPkg, ...prev]);
    setReceiveTarget(null);
    showToast(`Pre-arrival ${pa.trackingNo} received as ${nextPkg.packageNo}.`);
  }

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-4 py-2.5 text-xs font-semibold text-[var(--brand-accent-dark)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--brand-accent)]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {tab === "packages" ? (
        <>
          {/* Top 4 Cards (matching Shopme) */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-[var(--dark-main)] p-5 text-white shadow-sm transition-colors hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              <span className="text-sm font-bold">Register Package</span>
            </button>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Draft</p>
              <div className="mt-3 flex items-end justify-between">
                <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {packages.filter((p) => p.status === "DRAFT").length}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-50 text-pink-600">
                  <Info className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Action Required</p>
              <div className="mt-3 flex items-end justify-between">
                <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {packages.filter((p) => p.status === "ACTION REQUIRED").length}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="h-4 w-4" />
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTab("pre_arrivals")}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-slate-300 transition-colors cursor-pointer"
            >
              <p className="text-xs font-medium text-slate-500">Pre Arrivals</p>
              <div className="mt-3 flex w-full items-end justify-between">
                <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                  {preArrivals.filter((p) => p.status === "PENDING").length}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Truck className="h-4 w-4" />
                </span>
              </div>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
            >
              <option value="ALL">Status: All</option>
              <option value="DISCARDED">Status: Discarded</option>
              <option value="DRAFT">Status: Draft</option>
              <option value="ACTION REQUIRED">Status: Action Required</option>
              <option value="IN REVIEW">Status: In Review</option>
              <option value="READY TO SEND">Status: Ready to Send</option>
              <option value="SHIP REQUESTED">Status: Request Ship</option>
              <option value="SHIPPED">Status: Shipped</option>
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

          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500 whitespace-nowrap">
                  <tr>
                    <th className="w-10 px-4 py-3" />
                    <th className="px-4 py-3">Package No.</th>
                    <th className="px-4 py-3">Tracking No.</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Received At</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((pkg, idx) => (
                    <tr key={pkg.id} className="hover:bg-[#f9f9ff]">
                      <td className="px-4 py-3.5 text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--dark-main)]">{pkg.packageNo}</p>
                        <p className="text-[11px] text-slate-400">Rack: {pkg.rack}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <p className="font-medium text-slate-800">{pkg.trackingNo}</p>
                          <button
                            type="button"
                            title="Copy tracking number"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(pkg.trackingNo);
                              } catch {
                                // Ignore clipboard denial in headless browsers
                              }
                              showToast("Tracking number copied");
                            }}
                            className="text-slate-400 hover:text-[var(--brand-accent)] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-400">{pkg.courierLocal}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--dark-main)]">{pkg.customerName}</p>
                        <p className="text-[11px] text-slate-400">{pkg.suiteNo}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">{pkg.receivedAt}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap ${STATUS_PILL[pkg.status]}`}
                        >
                          {pkg.status}
                        </span>
                      </td>
                      <td className="relative px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/admin/packages/${pkg.id}`}
                            title="View Package"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            title="Print Package Slip"
                            onClick={() => window.print()}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dark-main)] hover:opacity-90 text-white cursor-pointer"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                          {pkg.status !== "SHIP REQUESTED" && pkg.status !== "SHIPPED" && (
                            <button
                              type="button"
                              title="More Options"
                              onClick={() =>
                                setMenuOpenId((prev) => (prev === pkg.id ? null : pkg.id))
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-slate-300 cursor-pointer"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {menuOpenId === pkg.id && (
                          <div className="absolute right-4 top-12 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-lg space-y-0.5">
                            {!pkg.invoiceReceived && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (hasAuthToken()) {
                                    try {
                                      await apiFetch(`/admin/packages/${pkg.id}/verify-invoice`, {
                                        method: "POST",
                                      });
                                    } catch (err) {
                                      showToast(err instanceof Error ? err.message : "Verify failed.");
                                      return;
                                    }
                                  }
                                  setPackages((prev) =>
                                    prev.map((item) =>
                                      item.id === pkg.id
                                        ? { ...item, invoiceReceived: true, status: "READY TO SEND" }
                                        : item
                                    )
                                  );
                                  setMenuOpenId(null);
                                  showToast(`Invoice verified for ${pkg.packageNo}.`);
                                }}
                                className="flex w-full items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-[var(--brand-accent-dark)] hover:bg-emerald-50 cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Verify Invoice
                              </button>
                            )}
                            {(!hasAuthToken() || getStoredAuth().user?.role === "SUPER_ADMIN") && (
                              <button
                                type="button"
                                disabled={pkg.status === "SHIPPED"}
                                onClick={async () => {
                                  if (hasAuthToken()) {
                                    try {
                                      await apiFetch(`/admin/packages/${pkg.id}`, {
                                        method: "DELETE",
                                      });
                                    } catch (err) {
                                      showToast(err instanceof Error ? err.message : "Delete failed.");
                                      return;
                                    }
                                  }
                                  setPackages((prev) => prev.filter((item) => item.id !== pkg.id));
                                  setMenuOpenId(null);
                                  showToast(`Package ${pkg.packageNo} deleted.`);
                                }}
                                className="flex w-full items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-red-600 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <AdminPaginator total={filtered.length} />
          </div>
        </>
      ) : (
        /* Pre Arrivals Tab */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <select
              value={paStatusFilter}
              onChange={(e) => setPaStatusFilter(e.target.value)}
              className="h-9 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[var(--brand-accent)] focus:outline-none"
            >
              <option value="ALL">Status: All</option>
              <option value="PENDING">Status: Pending</option>
              <option value="RECEIVED">Status: Received</option>
            </select>
            <button
              type="button"
              onClick={() => setPaStatusFilter("ALL")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-[var(--dark-main)] cursor-pointer"
              title="Clear filter"
              aria-label="Clear filter"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[12px] font-medium text-slate-500 whitespace-nowrap">
                  <tr>
                    <th className="px-4 py-3">OTP / Tracking No</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">ETA</th>
                    <th className="px-4 py-3">Created At</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPreArrivals.map((pa) => (
                    <tr key={pa.id} className="hover:bg-[#f9f9ff]">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[var(--dark-main)]">{pa.otp}</p>
                        <p className="text-[11px] text-slate-500">{pa.trackingNo}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--dark-main)]">{pa.customer}</p>
                        <p className="text-[11px] text-slate-400">{pa.suiteNo}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{pa.eta}</td>
                      <td className="px-4 py-3.5">
                        <p className="text-slate-700">{pa.createdAt}</p>
                        <p className="text-[11px] text-slate-400">{pa.time}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            pa.status === "RECEIVED"
                              ? "border-emerald-400 bg-white text-emerald-700"
                              : "border-yellow-300 bg-[#fef08a] text-yellow-900"
                          }`}
                        >
                          {pa.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title="View & Receive"
                            onClick={() => setReceiveTarget(pa)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {pa.status === "PENDING" && (
                            <button
                              type="button"
                              title="More Options"
                              onClick={() => setReceiveTarget(pa)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-slate-300 cursor-pointer"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <AdminPaginator total={filteredPreArrivals.length} />
          </div>
        </div>
      )}

      {/* Modal: Register Package (Full Multi-Piece + Supplier) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Register Package</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRegister} className="mt-4 space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Select Customer *
                  </label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  >
                    {customersList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.suiteNo})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Rack Slot *</label>
                  <select
                    value={rack}
                    onChange={(e) => setRack(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  >
                    {ADMIN_RACKS.map((r) => (
                      <option key={r.id} value={r.label}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Reference Tracking
                  </label>
                  <input
                    type="text"
                    required
                    value={refTracking}
                    onChange={(e) => setRefTracking(e.target.value)}
                    placeholder="Vendor tracking no. e.g. Shopee / JNE"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-600">
                      Select Vendor / Supplier
                    </label>
                    <button
                      type="button"
                      onClick={() => setAddingVendor((prev) => !prev)}
                      className="text-[11px] font-semibold text-[var(--brand-accent)] hover:underline cursor-pointer"
                    >
                      + Add new supplier
                    </button>
                  </div>
                  {addingVendor ? (
                    <div className="mt-1 flex gap-1.5">
                      <input
                        type="text"
                        value={newVendorName}
                        onChange={(e) => setNewVendorName(e.target.value)}
                        placeholder="Supplier name..."
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddVendor}
                        className="rounded-xl bg-[var(--brand-accent)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    <select
                      value={vendor}
                      onChange={(e) => setVendor(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                    >
                      {vendors.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Multi-Piece Measurements */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-[#f9f9ff] p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[var(--dark-main)]">
                    Piece(s) Actual &amp; Volumetric Weight
                  </p>
                  <button
                    type="button"
                    onClick={addPieceRow}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-accent)] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add New Piece
                  </button>
                </div>

                {pieces.map((pc, idx) => (
                  <div key={pc.id} className="grid grid-cols-5 items-end gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-600">
                        #{idx + 1} Weight (KG)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={pc.weightKg}
                        onChange={(e) => updatePiece(pc.id, "weightKg", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600">L (CM)</label>
                      <input
                        type="number"
                        value={pc.lengthCm}
                        onChange={(e) => updatePiece(pc.id, "lengthCm", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600">W (CM)</label>
                      <input
                        type="number"
                        value={pc.widthCm}
                        onChange={(e) => updatePiece(pc.id, "widthCm", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600">H (CM)</label>
                      <input
                        type="number"
                        value={pc.heightCm}
                        onChange={(e) => updatePiece(pc.id, "heightCm", e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex justify-end">
                      {pieces.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPieces((prev) => prev.filter((x) => x.id !== pc.id))}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <p className="pt-1 text-xs text-slate-500">
                  Total Actual:{" "}
                  <strong className="tabular-nums text-[var(--dark-main)]">
                    {totalActualWeight.toFixed(2)} kg
                  </strong>{" "}
                  · Total Vol. Weight:{" "}
                  <strong className="tabular-nums text-[var(--dark-main)]">{totalVolWeight} kg</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-6 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowCustomerItems}
                    onChange={(e) => setAllowCustomerItems(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-accent)]"
                  />
                  Allow customer to add items?
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={invoiceReceived}
                    onChange={(e) => setInvoiceReceived(e.target.checked)}
                    className="h-4 w-4 accent-[var(--brand-accent)]"
                  />
                  Shop Invoice Received?
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Optional warehouse notes..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Pre-Arrival Receive */}
      {receiveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Receive Pre-Arrival</h2>
              <button
                type="button"
                onClick={() => setReceiveTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Customer</p>
                <p className="font-semibold text-[var(--dark-main)]">{receiveTarget.customer}</p>
                <p className="text-[11px] text-slate-500">{receiveTarget.suiteNo}</p>
              </div>
              <div>
                <p className="text-slate-400">OTP / Tracking</p>
                <p className="font-semibold text-[var(--dark-main)]">{receiveTarget.trackingNo}</p>
                <p className="text-[11px] text-slate-500">{receiveTarget.otp}</p>
              </div>
              <div>
                <p className="text-slate-400">Vendor</p>
                <p className="font-semibold text-[var(--dark-main)]">{receiveTarget.vendor}</p>
              </div>
              <div>
                <p className="text-slate-400">ETA</p>
                <p className="font-semibold text-[var(--dark-main)]">{receiveTarget.eta}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">Package Details</p>
                <p className="font-medium text-slate-700">{receiveTarget.description}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReceiveTarget(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Close
              </button>
              {receiveTarget.status === "PENDING" && (
                <button
                  type="button"
                  onClick={() => handleReceivePreArrival(receiveTarget)}
                  className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Receive Package
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
