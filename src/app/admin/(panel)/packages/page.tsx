"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AdminPaginator } from "@/components/AdminPaginator";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { AdminTableSkeletonRows } from "@/components/AdminSkeleton";
import { CustomerSearchSelect } from "@/components/CustomerSearchSelect";
import { apiFetch, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { ADMIN_CUSTOMERS, ADMIN_PACKAGES, ADMIN_RACKS, AdminPackageRow } from "@/data/mock-admin";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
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

const INITIAL_VENDORS = ["Shopee", "Tokopedia", "Lazada", "Blibli", "JNE", "J&T Express"];

export default function AdminPackagesPage() {
  const router = useRouter();

  const [packages, setPackages] = useState<ExtendedPackageRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [customersList, setCustomersList] = useState(
    ADMIN_CUSTOMERS.map((c) => ({ id: c.id, name: c.name, suiteNo: c.suiteNo }))
  );

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  const [vendors, setVendors] = useState<string[]>(INITIAL_VENDORS);
  const [addingVendor, setAddingVendor] = useState(false);
  const [newVendorName, setNewVendorName] = useState("");
  const [categoriesList, setCategoriesList] = useState<Array<{ id: string; name: string }>>([
    { id: "cat-1", name: "GENERAL CARGO" },
    { id: "cat-2", name: "FASHION & APPAREL" },
    { id: "cat-3", name: "COSMETICS & SKINCARE" },
    { id: "cat-4", name: "ELECTRONICS" },
    { id: "cat-5", name: "FOOD & BEVERAGES" },
  ]);
  const [addingCategory, setAddingCategory] = useState(false);
  const [managingCategories, setManagingCategories] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [rack, setRack] = useState("R-01");
  const [refTracking, setRefTracking] = useState("");
  const [categories, setCategories] = useState("");
  const [vendor, setVendor] = useState(INITIAL_VENDORS[0]);
  const [pieces, setPieces] = useState<PieceInput[]>([
    { id: "pc-1", weightKg: "", lengthCm: "", widthCm: "", heightCm: "" },
  ]);
  const [allowCustomerItems, setAllowCustomerItems] = useState(false);
  const [invoiceReceived, setInvoiceReceived] = useState(false);
  const [customerRequests, setCustomerRequests] = useState<
    Array<{
      id: string;
      orderNo: string;
      suiteNo: string;
      productName: string;
      qty: number;
      notes?: string;
      requestedAt?: string;
      totalQuoteUsd?: number;
      status: string;
      mappedPackageId?: string;
    }>
  >([]);
  const [expandedOrderIds, setExpandedOrderIds] = useState<string[]>([]);
  const [selectedMapIds, setSelectedMapIds] = useState<string[]>([]);
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (!modalOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!hasAuthToken()) {
      setPackages(ADMIN_PACKAGES);
      setLoading(false);
      return;
    }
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
        if (Array.isArray(res.packages)) {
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
      .catch(() => {})
      .finally(() => setLoading(false));

    apiFetch<{
      customers?: Array<{ id: string; name: string; suiteNo: string }>;
    }>("/admin/customers?limit=100")
      .then((res) => {
        if (Array.isArray(res.customers)) {
          setCustomersList(res.customers);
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

    apiFetch<{ categories: Array<{ id: string; name: string }> }>("/admin/categories")
      .then((res) => {
        if (Array.isArray(res.categories)) {
          setCategoriesList(res.categories);
        }
      })
      .catch(() => {});
  }, []);

  async function handleAddCategory() {
    const trimmed = newCategoryName.trim().toUpperCase();
    if (trimmed.length < 2) return;
    setSavingCategory(true);
    try {
      if (hasAuthToken()) {
        const created = await apiFetch<{ id: string; name: string }>("/admin/categories", {
          method: "POST",
          body: JSON.stringify({ name: trimmed }),
        });
        setCategoriesList((prev) => {
          const exists = prev.some((c) => c.name === created.name);
          if (exists) return prev;
          return [...prev, created].sort((a, b) => a.name.localeCompare(b.name));
        });
        setCategories(created.name);
      } else {
        setCategoriesList((prev) => {
          if (prev.some((c) => c.name === trimmed)) return prev;
          return [...prev, { id: `cat-${Date.now()}`, name: trimmed }].sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        });
        setCategories(trimmed);
      }
      setNewCategoryName("");
      setAddingCategory(false);
      showToast(`Category "${trimmed}" added.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed adding category", "error");
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleDeleteCategory(cat: { id: string; name: string }) {
    try {
      if (hasAuthToken() && !cat.id.startsWith("cat-")) {
        await apiFetch(`/admin/categories/${cat.id}`, { method: "DELETE" });
      }
      setCategoriesList((prev) => prev.filter((c) => c.id !== cat.id));
      if (categories === cat.name) {
        setCategories("");
      }
      showToast(`Category "${cat.name}" deleted.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed deleting category", "error");
    }
  }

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

  const [page, setPage] = useState(1);
  const filtered = packages.filter((p) => statusFilter === "ALL" || p.status === statusFilter);
  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / 15)));
  const paginatedPackages = filtered.slice((safePage - 1) * 15, safePage * 15);

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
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
    if (registering) return;
    const cust = customersList.find((c) => c.id === customerId) ?? customersList[0];
    const tracking = refTracking.trim() || "LOCAL-NEW";
    const weight = Number(totalActualWeight.toFixed(2)) || 1;
    const firstPiece = pieces[0];
    if (hasAuthToken()) {
      setRegistering(true);
      try {
        const res = await apiFetch<{ id?: string; packageNo?: string; status?: string }>(
          "/admin/packages",
          {
            method: "POST",
            body: JSON.stringify({
              suiteNo: cust.suiteNo,
              rackCode: rack,
              localTrackingNo: tracking,
              courierLocal: vendor || "JNE",
              categories: categories.trim() || "GENERAL CARGO",
              description: remarks.trim() || "Inbound Package",
              actualWeightKg: weight,
              lengthCm: Number(firstPiece?.lengthCm) || 0,
              widthCm: Number(firstPiece?.widthCm) || 0,
              heightCm: Number(firstPiece?.heightCm) || 0,
            }),
          }
        );
        const nextSeq = packages.length + 1;
        if (res.id) {
          for (const srId of selectedMapIds) {
            await apiFetch(`/admin/shopping/${srId}/map`, {
              method: "POST",
              body: JSON.stringify({ packageId: res.id }),
            }).catch(() => {});
          }
        }
        const created: ExtendedPackageRow = {
          id: res.id || `pkg-${nextSeq}`,
          packageNo: res.packageNo || `PKG-${nextSeq}`,
          rack,
          trackingNo: tracking,
          courierLocal: vendor || "JNE",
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
        showToast(err instanceof Error ? err.message : "Failed to register package.", "error");
        return;
      } finally {
        setRegistering(false);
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

  return (
    <div className="space-y-5">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />

      {/* Top 3 Cards (Register Package, Draft, Action Required) */}
          <div className="grid max-w-[620px] grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-[#0f172a] p-5 text-white shadow-sm transition-colors hover:bg-[#1e293b] cursor-pointer"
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
                  {loading ? (
                    <AdminTableSkeletonRows cols={7} rows={6} />
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-10 text-center text-sm text-slate-500">
                        No packages found.
                      </td>
                    </tr>
                  ) : null}
                  {paginatedPackages.map((pkg, idx) => (
                    <tr key={pkg.id} className="hover:bg-[#f9f9ff]">
                      <td className="px-4 py-3.5 text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3.5">
                        <CopyableText
                          value={pkg.packageNo}
                          label="Package No"
                          className="font-semibold text-[var(--dark-main)]"
                          onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                        />
                        <p className="text-[11px] text-slate-400">Rack: {pkg.rack}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <CopyableText
                          value={pkg.trackingNo}
                          label="Tracking No"
                          showIcon
                          className="font-medium text-slate-800"
                          onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                        />
                        <p className="text-[11px] text-slate-400">{pkg.courierLocal}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div>
                          <CopyableText
                            value={pkg.customerName}
                            label="Customer"
                            className="font-medium text-[var(--dark-main)]"
                            onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                          />
                        </div>
                        <div>
                          <CopyableText
                            value={pkg.suiteNo}
                            label="Suite ID"
                            className="text-[11px] text-slate-400"
                            onCopied={(lbl, val) => showToast(`Copied ${lbl}: ${val}`, "neutral")}
                          />
                        </div>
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
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-white transition"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            title="Print Package Slip"
                            onClick={() => window.print()}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#00558B] via-[#0068A8] to-[#0077BE] text-white shadow-xs transition hover:opacity-90 cursor-pointer"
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
            <AdminPaginator total={filtered.length} page={safePage} pageSize={15} onPageChange={setPage} />
          </div>

      {/* Modal: Register Package (Full Multi-Piece + Supplier) */}
      {modalOpen && (
        <div
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/45 p-4"
        >
          <div
            onWheel={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain"
          >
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
                  <div className="mt-1">
                    <CustomerSearchSelect
                      customers={customersList}
                      value={customerId}
                      onChange={setCustomerId}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Rack Slot *</label>
                  <select
                    value={rack}
                    onChange={(e) => setRack(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  >
                    <option value="">Select rack slot...</option>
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
                      Categories *
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingCategory((prev) => !prev);
                          setManagingCategories(false);
                        }}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--brand-accent)] hover:underline cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setManagingCategories((prev) => !prev);
                          setAddingCategory(false);
                        }}
                        className="text-[11px] font-semibold text-slate-500 hover:text-[#E01A35] hover:underline cursor-pointer"
                      >
                        {managingCategories ? "Done" : "Manage"}
                      </button>
                    </div>
                  </div>
                  <select
                    value={categories}
                    onChange={(e) => setCategories(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  >
                    <option value="">Select category...</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {addingCategory && (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCategory();
                          }
                        }}
                        placeholder="e.g. SPARE PARTS"
                        className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs uppercase focus:border-[var(--brand-accent)] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingCategory || newCategoryName.trim().length < 2}
                        onClick={handleAddCategory}
                        className="rounded-lg bg-[var(--brand-accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-50 cursor-pointer"
                      >
                        {savingCategory ? "Saving..." : "Save"}
                      </button>
                    </div>
                  )}
                  {managingCategories && (
                    <div className="mt-2 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2">
                      {categoriesList.length === 0 ? (
                        <span className="text-[11px] text-slate-400">No categories available.</span>
                      ) : (
                        categoriesList.map((cat) => (
                          <span
                            key={cat.id}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
                          >
                            {cat.name}
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              aria-label={`Delete ${cat.name}`}
                              className="rounded-full p-0.5 text-slate-400 hover:bg-red-50 hover:text-[#E01A35] cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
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
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setAllowCustomerItems(checked);
                      if (checked) setInvoiceReceived(false);
                    }}
                    className="h-4 w-4 accent-[var(--brand-accent)]"
                  />
                  Allow customer to add items?
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={invoiceReceived}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setInvoiceReceived(checked);
                      if (checked) {
                        setAllowCustomerItems(false);
                        if (hasAuthToken()) {
                          apiFetch<{
                            requests: Array<{
                              id: string;
                              orderNo: string;
                              suiteNo: string;
                              productName: string;
                              qty: number;
                              totalQuoteUsd?: number;
                              status: string;
                              mappedPackageId?: string;
                            }>;
                          }>("/admin/shopping?limit=100")
                            .then((res) => {
                              if (Array.isArray(res.requests)) {
                                setCustomerRequests(res.requests);
                              }
                            })
                            .catch(() => {});
                        }
                      }
                    }}
                    className="h-4 w-4 accent-[var(--brand-accent)]"
                  />
                  Shop Invoice Received?
                </label>
              </div>

              {invoiceReceived && customerId && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-[var(--dark-main)]">
                    Map Paid Shopping Request Items (Suite:{" "}
                    {customersList.find((c) => c.id === customerId)?.suiteNo || "-"})
                  </p>
                  {(() => {
                    const custSuite = customersList.find((c) => c.id === customerId)?.suiteNo;
                    const eligible = customerRequests.filter(
                      (r) =>
                        (!custSuite || r.suiteNo === custSuite) &&
                        ["PAID", "PURCHASED", "IN_WAREHOUSE", "ORDER_PLACED"].includes(
                          (r.status || "").toUpperCase()
                        )
                    );
                    if (eligible.length === 0) {
                      return (
                        <p className="text-[11px] text-slate-500">
                          No paid shopping requests found for this customer.
                        </p>
                      );
                    }
                    return (
                      <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white">
                        <div className="grid grid-cols-12 items-center border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-500">
                          <span className="col-span-4">Order No.</span>
                          <span className="col-span-3">Requested At</span>
                          <span className="col-span-3">Status</span>
                          <span className="col-span-2 text-right">No. of items</span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {eligible.map((r) => {
                            const expanded = expandedOrderIds.includes(r.id);
                            const mapped = Boolean(r.mappedPackageId);
                            const checked = selectedMapIds.includes(r.id);
                            return (
                              <div key={r.id} className="text-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedOrderIds((prev) =>
                                      prev.includes(r.id)
                                        ? prev.filter((x) => x !== r.id)
                                        : [...prev, r.id]
                                    )
                                  }
                                  className="grid w-full grid-cols-12 items-center px-3 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
                                >
                                  <span className="col-span-4 inline-flex items-center gap-1.5 font-semibold text-[var(--dark-main)]">
                                    <ChevronDown
                                      className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                                        expanded ? "rotate-0" : "-rotate-90"
                                      }`}
                                    />
                                    <span>{r.orderNo}</span>
                                  </span>
                                  <span className="col-span-3 text-[11px] text-slate-500">
                                    {r.requestedAt || "-"}
                                  </span>
                                  <span className="col-span-3">
                                    <span className="inline-block rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-700">
                                      {r.status.replace(/_/g, " ")}
                                    </span>
                                  </span>
                                  <span className="col-span-2 text-right tabular-nums text-slate-600">
                                    1
                                  </span>
                                </button>
                                {expanded && (
                                  <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-2">
                                    <div className="grid grid-cols-12 items-center pb-1.5 text-[10px] font-semibold uppercase text-slate-400">
                                      <span className="col-span-6">Item Name</span>
                                      <span className="col-span-4">Variant</span>
                                      <span className="col-span-2 text-right">Quantity</span>
                                    </div>
                                    <label
                                      className={`grid grid-cols-12 items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-2 ${
                                        mapped ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                                      }`}
                                    >
                                      <span className="col-span-6 flex items-center gap-2">
                                        <input
                                          type="checkbox"
                                          disabled={mapped}
                                          checked={checked}
                                          onChange={(e) => {
                                            if (e.target.checked) {
                                              setSelectedMapIds((prev) => [...prev, r.id]);
                                            } else {
                                              setSelectedMapIds((prev) =>
                                                prev.filter((x) => x !== r.id)
                                              );
                                            }
                                          }}
                                          className="h-3.5 w-3.5 shrink-0 accent-[var(--brand-accent)]"
                                        />
                                        <span className="truncate font-medium text-slate-800">
                                          {r.productName}
                                        </span>
                                      </span>
                                      <span className="col-span-4 truncate text-[11px] text-slate-500">
                                        {r.notes || "-"}
                                      </span>
                                      <span className="col-span-2 flex items-center justify-end gap-1.5 tabular-nums text-slate-700">
                                        <span>{r.qty}</span>
                                        {mapped && (
                                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600">
                                            Already Mapped
                                          </span>
                                        )}
                                      </span>
                                    </label>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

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
                  disabled={registering}
                  className="rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
                >
                  {registering ? "Registering..." : "Register"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
