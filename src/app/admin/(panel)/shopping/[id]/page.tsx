"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { AdminTableSkeletonRows } from "@/components/AdminSkeleton";
import { ADMIN_PACKAGES, ADMIN_SHOPPING } from "@/data/mock-admin";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Info,
  Mail,
  MessageCircle,
  MessageSquare,
  MoreVertical,
  PackageCheck,
  Phone,
  Receipt,
  Printer,
  ReceiptText,
  Search,
  User,
  X,
} from "lucide-react";

interface ShoppingDetail {
  id: string;
  orderNo: string;
  requestedAt: string;
  time?: string;
  customerName: string;
  suiteNo: string;
  customerEmail?: string;
  customerPhone?: string;
  productName: string;
  productUrl?: string;
  qty: number;
  notes?: string;
  brand?: string;
  color?: string;
  size?: string;
  items?: Array<{
    id?: string;
    productName: string;
    productUrl?: string;
    qty: number;
    notes?: string;
    brand?: string;
    color?: string;
    size?: string;
    unitPriceUsd?: number;
    available?: boolean;
  }>;
  rejectReason?: string;
  status: string;
  itemPriceUsd?: number;
  marginUsd?: number;
  totalQuoteUsd?: number;
  mappedPackageId?: string;
  mappedPackageNo?: string;
  itemStatus?: string;
}

interface ActionLogItem {
  id: string;
  actor: string;
  note: string;
  createdAt: string;
}

const QUOTE_STEPS = [
  { title: "Requested", pendingText: "Waiting for request" },
  { title: "Quotation Ready", pendingText: "Quotation is not ready yet!" },
  { title: "Quotation Confirmed", pendingText: "Quotation is not confirmed yet!" },
  { title: "Invoiced", pendingText: "Waiting for raise invoice" },
  { title: "Pending Payment Approval", pendingText: "Waiting for upload payment slip" },
  { title: "Payment Approved", pendingText: "Waiting for payment approval" },
  { title: "Order placed", pendingText: "Waiting for complete" },
];

function getStatusMeta(status: string): { label: string; cls: string } {
  const s = (status || "").toUpperCase();
  if (s === "PENDING_QUOTE" || s === "REQUESTED") {
    return { label: "REQUESTED", cls: "border-amber-400 bg-amber-50 text-amber-700" };
  }
  if (s === "QUOTED" || s === "QUOTATION READY") {
    return { label: "QUOTATION READY", cls: "border-emerald-500 bg-emerald-50 text-emerald-700" };
  }
  if (s === "INVOICED") {
    return { label: "INVOICED", cls: "border-purple-400 bg-purple-50 text-purple-700" };
  }
  if (s === "PURCHASED" || s === "ORDER PLACED") {
    return { label: "ORDER PLACED", cls: "border-emerald-500 bg-emerald-50 text-emerald-700" };
  }
  if (s === "PAID" || s === "IN_WAREHOUSE" || s === "COMPLETED") {
    return {
      label: s === "IN_WAREHOUSE" ? "COMPLETED" : s,
      cls: "border-emerald-500 bg-emerald-50 text-emerald-700",
    };
  }
  if (s === "REJECTED" || s === "CANCELLED") {
    return { label: "CANCELLED", cls: "border-rose-400 bg-rose-50 text-rose-600" };
  }
  return { label: s || "REQUESTED", cls: "border-slate-300 bg-slate-50 text-slate-700" };
}

function getCompletedStepCount(status: string, invoiceStatus?: string, orderStatus?: string): number {
  const s = (status || "").toUpperCase();
  const inv = (invoiceStatus || "").toUpperCase();
  const os = (orderStatus || "").toUpperCase();
  if (
    s === "IN_WAREHOUSE" ||
    s === "COMPLETED" ||
    s === "PURCHASED" ||
    s === "ORDER PLACED" ||
    os === "ORDERED" ||
    os === "RECEIVED"
  ) {
    return 7;
  }
  if (s === "PAID" || inv === "PAID") return 6;
  if (inv === "PENDING_APPROVAL") return 5;
  if (s === "INVOICED" || s === "APPROVED" || inv === "UNPAID") return 4;
  if (s === "QUOTED" || s === "QUOTATION READY") return 2;
  return 1;
}

export default function AdminShoppingDetailPage() {
  const params = useParams<{ id: string }>();
  const [req, setReq] = useState<ShoppingDetail>(() => {
    const found = ADMIN_SHOPPING.find((r) => r.id === params.id) ?? ADMIN_SHOPPING[0];
    return {
      ...found,
      customerEmail: "customer@indoraajje.demo",
      customerPhone: "+960 778-1000",
      notes: "-",
    };
  });

  const [unitPrice, setUnitPrice] = useState<number>(
    req.itemPriceUsd && req.qty > 0 ? req.itemPriceUsd / req.qty : 0
  );
  const [available, setAvailable] = useState<boolean>(true);
  const [status, setStatus] = useState<string>(req.status);
  const [commissionPct, setCommissionPct] = useState<number>(8);
  const [editingCommission, setEditingCommission] = useState(false);
  const [commissionInput, setCommissionInput] = useState("8");

  const [itemChecked, setItemChecked] = useState(true);
  const [extraChecked, setExtraChecked] = useState<Record<number, boolean>>({});
  const [openMenuIdx, setOpenMenuIdx] = useState<number | null>(null);
  const [editingItemIdx, setEditingItemIdx] = useState<number>(0);
  const [editItemModalOpen, setEditItemModalOpen] = useState(false);
  const [modalProductInput, setModalProductInput] = useState("");
  const [modalBrandInput, setModalBrandInput] = useState("");
  const [modalColorInput, setModalColorInput] = useState("");
  const [modalSizeInput, setModalSizeInput] = useState("");
  const [modalPriceInput, setModalPriceInput] = useState("0");
  const [modalAvailableInput, setModalAvailableInput] = useState(true);
  const [remarksModalOpen, setRemarksModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReasonInput, setRejectReasonInput] = useState("");

  const [mapped, setMapped] = useState(false);
  const [mappedPackageId, setMappedPackageId] = useState<string | null>(null);
  const [mappedPackageNo, setMappedPackageNo] = useState<string | null>(null);
  const [itemStatus, setItemStatus] = useState<string>("APPROVED");
  const [mapDrawerOpen, setMapDrawerOpen] = useState(false);
  const [trackingQuery, setTrackingQuery] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchingPkg, setSearchingPkg] = useState(false);
  const [foundPkg, setFoundPkg] = useState<{
    id: string;
    packageNo: string;
    trackingNo: string;
  } | null>(null);
  const [mappingBusy, setMappingBusy] = useState(false);

  const [invoiceExpanded, setInvoiceExpanded] = useState(false);
  const [logs, setLogs] = useState<ActionLogItem[]>([]);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logInput, setLogInput] = useState("");

  const [busyAction, setBusyAction] = useState(false);
  const [loading, setLoading] = useState<boolean>(() => hasAuthToken());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");

  const [reqInvoice, setReqInvoice] = useState<{
    id: string;
    invoiceNo: string;
    amountUsd: number;
    status: string;
    proofFileKey: string;
  } | null>(null);
  const [approvingInv, setApprovingInv] = useState(false);
  const [quotationEdited, setQuotationEdited] = useState(false);
  const [orderStatus, setOrderStatus] = useState<"" | "ORDERED" | "RECEIVED" | "REFUNDED">("");
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{
      request: ShoppingDetail & { orderStatus?: string };
      invoice?: { id: string; invoiceNo: string; amountUsd: number; status: string; proofFileKey: string };
    }>(`/admin/shopping/${params.id}`)
      .then((res) => {
        if (res.invoice) setReqInvoice(res.invoice);
        const found = res.request;
        if (found) {
          const os = (found.orderStatus || "").toUpperCase();
          if (os === "ORDERED" || os === "RECEIVED" || os === "REFUNDED") {
            setOrderStatus(os);
          } else {
            setOrderStatus("");
          }
          setReq(found);
          setStatus(found.status);
          if (found.itemPriceUsd && found.qty > 0) {
            setUnitPrice(found.itemPriceUsd / found.qty);
          } else {
            setUnitPrice(0);
          }
          if (found.mappedPackageId) {
            setMapped(true);
            setMappedPackageId(found.mappedPackageId);
            setMappedPackageNo(found.mappedPackageNo || found.mappedPackageId);
          }
          if (found.itemStatus) setItemStatus(found.itemStatus);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  function handleCopied(lbl: string | undefined, val: string) {
    showToast(`Copied ${lbl || "Value"}: ${val}`, "neutral");
  }

  async function copyValue(label: string, val: string) {
    try {
      await navigator.clipboard.writeText(val);
      showToast(`Copied ${label}: ${val}`);
    } catch {}
  }

  async function handleSearchPackage(e: FormEvent) {
    e.preventDefault();
    const q = trackingQuery.trim();
    if (!q) return;
    setSearchError(null);
    setFoundPkg(null);

    if (hasAuthToken()) {
      setSearchingPkg(true);
      try {
        const res = await apiFetch<{
          package: { id: string; packageNo: string; trackingNo: string };
        }>(`/admin/packages/by-tracking/${encodeURIComponent(q)}`);
        setFoundPkg(res.package);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Package not found";
        setSearchError(msg);
        showToast(msg, "error");
      } finally {
        setSearchingPkg(false);
      }
      return;
    }

    const mockFound = ADMIN_PACKAGES.find(
      (p) =>
        p.trackingNo.toLowerCase() === q.toLowerCase() ||
        p.packageNo.toLowerCase() === q.toLowerCase()
    );
    if (!mockFound) {
      setSearchError("Package not found");
      showToast("Package not found", "error");
      return;
    }
    setFoundPkg({
      id: mockFound.id,
      packageNo: mockFound.packageNo,
      trackingNo: mockFound.trackingNo,
    });
  }

  async function handleMapConfirm() {
    if (!foundPkg || !itemChecked) return;
    if (hasAuthToken()) {
      setMappingBusy(true);
      try {
        const res = await apiFetch<{
          ok: boolean;
          mappedPackageId: string;
          mappedPackageNo: string;
          itemStatus: string;
        }>(`/admin/shopping/${req.id}/map-items`, {
          method: "POST",
          body: JSON.stringify({ packageId: foundPkg.id }),
        });
        setMapped(true);
        setMappedPackageId(res.mappedPackageId);
        setMappedPackageNo(res.mappedPackageNo);
        setItemStatus(res.itemStatus);
        setStatus("IN_WAREHOUSE");
        setMapDrawerOpen(false);
        showToast(`Mapped to ${res.mappedPackageNo}`);
      } catch (err) {
        setSearchError(err instanceof Error ? err.message : "Failed mapping items");
      } finally {
        setMappingBusy(false);
      }
      return;
    }
    setMapped(true);
    setMappedPackageId(foundPkg.id);
    setMappedPackageNo(foundPkg.packageNo);
    setItemStatus("RECEIVED");
    setStatus("IN_WAREHOUSE");
    setMapDrawerOpen(false);
    showToast(`Mapped to ${foundPkg.packageNo}`);
  }

  const displayItems =
    req.items && req.items.length > 0
      ? req.items
      : [
          {
            id: req.id,
            productName: req.productName,
            productUrl: req.productUrl,
            qty: req.qty,
            notes: req.notes,
            brand: req.brand,
            color: req.color,
            size: req.size,
            unitPriceUsd: unitPrice,
            available,
          },
        ];
  const primaryItem = displayItems[0];
  const primaryUnitPrice = Number(primaryItem?.unitPriceUsd ?? unitPrice) || 0;
  const primaryQty = primaryItem?.qty || req.qty || 1;
  const subTotal = displayItems.reduce(
    (sum, it) => sum + (Number(it.unitPriceUsd) || 0) * (it.qty || 1),
    0
  );
  const commissionUsd = Number(((subTotal * commissionPct) / 100).toFixed(2));
  const gstUsd = Number((((subTotal + commissionUsd) * 0.08) / 10).toFixed(2));
  const totalUsd = Number((subTotal + commissionUsd + gstUsd).toFixed(2));
  const totalMvr = (totalUsd * 15.42).toFixed(2);

  async function handleSendQuotation() {
    const itemPriceToSave = subTotal > 0 ? subTotal : 1;
    setBusyAction(true);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/shopping/${req.id}/quote`, {
          method: "POST",
          body: JSON.stringify({
            itemPriceUsd: itemPriceToSave,
            marginUsd: Number((commissionUsd + gstUsd).toFixed(2)),
            productName: req.productName,
            brand: req.brand || "",
            color: req.color || "",
            size: req.size || "",
          }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to send quotation");
        setBusyAction(false);
        return;
      }
    }
    if (subTotal <= 0) {
      setUnitPrice(Number((itemPriceToSave / Math.max(1, req.qty)).toFixed(2)));
    }
    setStatus("QUOTED");
    setBusyAction(false);
    showToast("Quotation sent to customer");
  }

  async function handleRejectSubmit(e: FormEvent) {
    e.preventDefault();
    const reason = rejectReasonInput.trim();
    if (!reason) return;
    setBusyAction(true);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/shopping/${req.id}/reject`, {
          method: "POST",
          body: JSON.stringify({ reason }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to reject request");
        setBusyAction(false);
        return;
      }
    }
    setReq((prev) => ({ ...prev, rejectReason: reason }));
    setStatus("REJECTED");
    setRejectModalOpen(false);
    setRejectReasonInput("");
    setBusyAction(false);
    showToast("Shopping request rejected");
  }

  async function handleComplete() {
    setBusyAction(true);
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/shopping/${req.id}/complete`, { method: "POST" });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to complete request");
        setBusyAction(false);
        return;
      }
    }
    setStatus("IN_WAREHOUSE");
    setBusyAction(false);
    showToast("Shopping request marked as completed");
  }

  function openEditItemModal(idx = 0) {
    const target = displayItems[idx] ?? displayItems[0];
    setEditingItemIdx(idx);
    setModalProductInput(target?.productName || req.productName);
    setModalBrandInput(target?.brand || "");
    setModalColorInput(target?.color || "");
    setModalSizeInput(target?.size || "");
    setModalPriceInput(String(target?.unitPriceUsd ?? (idx === 0 ? unitPrice : 0)));
    setModalAvailableInput(target?.available !== false);
    setOpenMenuIdx(null);
    setEditItemModalOpen(true);
  }

  async function handleSaveItemModal(e: FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(modalPriceInput);
    const nextUnitPrice = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const target = displayItems[editingItemIdx];
    const nextItems = displayItems.map((it, idx) =>
      idx === editingItemIdx
        ? {
            ...it,
            productName: modalProductInput.trim() || it.productName,
            brand: modalBrandInput.trim(),
            color: modalColorInput.trim(),
            size: modalSizeInput.trim(),
            unitPriceUsd: nextUnitPrice,
            available: modalAvailableInput,
          }
        : it
    );
    const nextSubTotal = nextItems.reduce(
      (sum, it) => sum + (Number(it.unitPriceUsd) || 0) * (it.qty || 1),
      0
    );
    const nextComm = Number(((nextSubTotal * commissionPct) / 100).toFixed(2));
    const nextGst = Number((((nextSubTotal + nextComm) * 0.08) / 10).toFixed(2));

    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/shopping/${req.id}/update-item`, {
          method: "POST",
          body: JSON.stringify({
            itemId: target?.id && target.id !== req.id ? target.id : "",
            productName: modalProductInput.trim() || target?.productName || req.productName,
            brand: modalBrandInput.trim(),
            color: modalColorInput.trim(),
            size: modalSizeInput.trim(),
            unitPriceUsd: nextUnitPrice,
            available: modalAvailableInput,
            itemPriceUsd: nextSubTotal,
            marginUsd: Number((nextComm + nextGst).toFixed(2)),
          }),
        });
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed updating item");
        return;
      }
    }

    setReq((prev) => ({
      ...prev,
      productName:
        editingItemIdx === 0 && nextItems.length === 1
          ? modalProductInput.trim() || prev.productName
          : prev.productName,
      brand: editingItemIdx === 0 ? modalBrandInput.trim() : prev.brand,
      color: editingItemIdx === 0 ? modalColorInput.trim() : prev.color,
      size: editingItemIdx === 0 ? modalSizeInput.trim() : prev.size,
      items: nextItems,
    }));
    setQuotationEdited(true);
    if (editingItemIdx === 0) {
      setUnitPrice(nextUnitPrice);
      setAvailable(modalAvailableInput);
    }
    setEditItemModalOpen(false);
    showToast("Item details updated");
  }

  function handleAddActionLog(e: FormEvent) {
    e.preventDefault();
    if (!logInput.trim()) return;
    setLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: "Admin",
        note: logInput.trim(),
        createdAt: new Date().toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
    setLogInput("");
    setLogModalOpen(false);
  }

  const badge = getStatusMeta(status);
  const completedSteps = getCompletedStepCount(status, reqInvoice?.status, orderStatus);
  const showOrderStatusCol =
    status === "PAID" || status === "PURCHASED" || status === "IN_WAREHOUSE" || status === "ORDER PLACED";
  const canSendQuotation = status === "PENDING_QUOTE" || (status === "QUOTED" && quotationEdited);

  return (
    <div className="space-y-6">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />

      {/* Top Header Summary Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="inline-flex items-center gap-2 text-[20px] font-bold tracking-tight text-slate-900">
              <span>Shopping Request #:</span>
              <CopyableText
                value={req.orderNo}
                label="Order No"
                showIcon
                onCopied={handleCopied}
              />
            </h1>
            <span
              className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badge.cls}`}
            >
              {badge.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <CopyableText
                value={req.customerName}
                label="Customer"
                onCopied={handleCopied}
              />
              <CopyableText
                value={req.suiteNo}
                label="Suite ID"
                display={`(${req.suiteNo})`}
                className="text-slate-500"
                onCopied={handleCopied}
              />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <CopyableText
                value={req.customerEmail || "customer@indoraajje.demo"}
                label="Email"
                showIcon
                onCopied={handleCopied}
              />
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[13px] text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <CopyableText
                value={req.customerPhone || "+960 778-1000"}
                label="Phone"
                showIcon
                onCopied={handleCopied}
              />
            </span>
            <a
              href={`https://wa.me/${(req.customerPhone || "9607781000").replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
          {status === "REJECTED" && req.rejectReason && (
            <p className="text-xs font-medium text-rose-600">
              Reject Reason: {req.rejectReason}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {(status === "PENDING_QUOTE" || status === "QUOTED") && (
            <>
              {canSendQuotation && (
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={async () => {
                    await handleSendQuotation();
                    setQuotationEdited(false);
                  }}
                  className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition disabled:opacity-60 cursor-pointer"
                >
                  Send Quotation
                </button>
              )}
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setRejectModalOpen(true)}
                className="rounded-md bg-[#D02126] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition hover:bg-[#b51b20] disabled:opacity-60 cursor-pointer"
              >
                Reject
              </button>
            </>
          )}
          {showOrderStatusCol && status !== "IN_WAREHOUSE" && (
            <button
              type="button"
              disabled={busyAction}
              onClick={handleComplete}
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition disabled:opacity-60 cursor-pointer"
            >
              Complete
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Links / Items */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold text-slate-800">Links / Items</h2>
          <div className="flex items-center gap-2">
            {mapped && mappedPackageId && (
              <Link
                href={`/admin/packages/${mappedPackageId}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <PackageCheck className="h-3.5 w-3.5" />
                Mapped: {mappedPackageNo}
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchError(null);
                setFoundPkg(null);
                setMapDrawerOpen(true);
              }}
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white shadow-xs transition cursor-pointer"
            >
              Map Items
            </button>
          </div>
        </div>

        <div className="overflow-visible rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <div className="overflow-visible">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-slate-200/80 bg-white text-[12px] font-medium text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-3.5" />
                  <th className="px-4 py-3.5">Item Name</th>
                  <th className="px-4 py-3.5">Brand</th>
                  <th className="px-4 py-3.5">Variant</th>
                  <th className="px-4 py-3.5">Available</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Quantity</th>
                  <th className="px-4 py-3.5">Unit Price</th>
                  <th className="px-4 py-3.5">Total</th>
                  {showOrderStatusCol && <th className="px-4 py-3.5">Order Status</th>}
                  <th className="w-14 px-4 py-3.5 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <AdminTableSkeletonRows cols={showOrderStatusCol ? 10 : 9} rows={2} />
                ) : (
                <>
                <tr className="align-top">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={itemChecked}
                      onChange={(e) => setItemChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#0f172a]"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-slate-700">1.</span>
                      <div className="space-y-0.5">
                        <p className="font-medium text-slate-900">
                          {req.items && req.items.length > 0 ? req.items[0].productName : req.productName}
                        </p>
                        <a
                          href={(req.items && req.items.length > 0 ? req.items[0].productUrl : req.productUrl) || "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block text-[12px] font-semibold text-[#0f172a] underline hover:opacity-80"
                        >
                          View link
                        </a>
                        {req.mappedPackageId && (
                          <div>
                            <Link
                              href={`/admin/packages/${req.mappedPackageId}`}
                              className="inline-block text-[12px] font-semibold text-[var(--brand-accent)] underline hover:opacity-80"
                            >
                              View Mapped Package
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-[12px] font-medium text-slate-700">
                    {primaryItem?.brand || req.brand || "-"}
                  </td>
                  <td className="px-4 py-4 text-[12px] text-slate-700">
                    {primaryItem?.notes ||
                      [primaryItem?.color || req.color, primaryItem?.size || req.size]
                        .filter(Boolean)
                        .join(" / ") ||
                      "-"}
                  </td>
                  <td className="px-4 py-4">
                    {(status !== "PENDING_QUOTE" || primaryUnitPrice > 0) && (
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          primaryItem?.available !== false && available
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : "border-rose-400 bg-rose-50 text-rose-600"
                        }`}
                      >
                        {primaryItem?.available !== false && available ? "YES" : "NO"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {status !== "PENDING_QUOTE" && (
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          (itemStatus || "").toUpperCase() === "REJECTED"
                            ? "border-rose-400 bg-rose-50 text-rose-700"
                            : (itemStatus || "").toUpperCase() === "PENDING"
                            ? "border-amber-400 bg-amber-50 text-amber-800"
                            : "border-emerald-500 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {itemStatus || "APPROVED"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-slate-800">{primaryQty}</td>
                  <td className="px-4 py-4 text-slate-800">
                    {primaryUnitPrice > 0 ? `$${primaryUnitPrice.toFixed(2)}` : ""}
                  </td>
                  <td className="px-4 py-4 text-slate-800">
                    {primaryUnitPrice > 0 ? `$${(primaryUnitPrice * primaryQty).toFixed(2)}` : ""}
                  </td>
                  {showOrderStatusCol && (
                    <td className="px-4 py-4">
                      <select
                        value={orderStatus}
                        onChange={async (e) => {
                          const raw = e.target.value;
                          const val = (raw === "__REMOVE__" ? "" : raw) as "" | "ORDERED" | "RECEIVED" | "REFUNDED";
                          setOrderStatus(val);
                          if (hasAuthToken()) {
                            try {
                              await apiFetch(`/admin/shopping/${params.id}/order-status`, {
                                method: "PATCH",
                                body: JSON.stringify({ orderStatus: val }),
                              });
                            } catch (err) {
                              showToast(
                                err instanceof Error ? err.message : "Failed to save order status.",
                                "error"
                              );
                              return;
                            }
                          }
                          if (val === "ORDERED") {
                            setStatus("ORDER PLACED");
                          }
                          showToast(
                            val ? `Order status updated to ${val}.` : "Order status removed.",
                            "success"
                          );
                        }}
                        className={`rounded border px-2.5 py-1 text-[11px] font-semibold uppercase focus:outline-none cursor-pointer ${
                          orderStatus === "ORDERED"
                            ? "border-amber-400 bg-amber-50 text-amber-800"
                            : orderStatus === "RECEIVED"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : orderStatus === "REFUNDED"
                            ? "border-rose-400 bg-rose-50 text-rose-700"
                            : "border-slate-300 bg-white text-slate-600"
                        }`}
                      >
                        <option value="" disabled hidden>
                          Select Status
                        </option>
                        <option value="__REMOVE__">Remove Status</option>
                        <option value="ORDERED">Ordered</option>
                        <option value="RECEIVED">Received</option>
                        <option value="REFUNDED">Refunded</option>
                      </select>
                    </td>
                  )}
                  <td className="relative px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setOpenMenuIdx((cur) => (cur === 0 ? null : 0))}
                      aria-label="More Options"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-white shadow-xs transition cursor-pointer"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {openMenuIdx === 0 && (
                      <div className="absolute right-4 top-14 z-30 w-36 rounded-lg border border-slate-200 bg-white py-1 text-left shadow-lg">
                        <button
                          type="button"
                          onClick={() => openEditItemModal(0)}
                          className="block w-full px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuIdx(null);
                            setRemarksModalOpen(true);
                          }}
                          className="block w-full px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
                        >
                          View Remarks
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
                {displayItems.slice(1).map((extraItem, idx) => {
                  const rowIdx = idx + 1;
                  const exUnit = Number(extraItem.unitPriceUsd) || 0;
                  return (
                  <tr key={extraItem.id || rowIdx} className="align-top bg-slate-50/40">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={extraChecked[rowIdx] ?? true}
                        onChange={(e) =>
                          setExtraChecked((prev) => ({ ...prev, [rowIdx]: e.target.checked }))
                        }
                        className="mt-0.5 h-4 w-4 rounded accent-[#0f172a]"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-2">
                        <span className="font-medium text-slate-700">{rowIdx + 1}.</span>
                        <div className="space-y-0.5">
                          <p className="font-medium text-slate-900">{extraItem.productName}</p>
                          {extraItem.productUrl && (
                            <a
                              href={extraItem.productUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-[12px] font-semibold text-[#0f172a] underline hover:opacity-80"
                            >
                              View link
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[12px] font-medium text-slate-700">
                      {extraItem.brand || "-"}
                    </td>
                    <td className="px-4 py-4 text-[12px] text-slate-700">
                      {extraItem.notes || [extraItem.color, extraItem.size].filter(Boolean).join(" / ") || "-"}
                    </td>
                    <td className="px-4 py-4">
                      {(status !== "PENDING_QUOTE" || exUnit > 0) && (
                        <span
                          className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                            extraItem.available === false
                              ? "border-rose-400 bg-rose-50 text-rose-600"
                              : "border-emerald-500 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {extraItem.available === false ? "NO" : "YES"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4" />
                    <td className="px-4 py-4 text-slate-800">{extraItem.qty}</td>
                    <td className="px-4 py-4 text-slate-800">
                      {exUnit > 0 ? `$${exUnit.toFixed(2)}` : "-"}
                    </td>
                    <td className="px-4 py-4 text-slate-800">
                      {exUnit > 0 ? `$${(exUnit * extraItem.qty).toFixed(2)}` : "-"}
                    </td>
                    {showOrderStatusCol && <td className="px-4 py-4" />}
                    <td className="relative px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setOpenMenuIdx((cur) => (cur === rowIdx ? null : rowIdx))}
                        aria-label="More Options"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-white shadow-xs transition cursor-pointer"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenuIdx === rowIdx && (
                        <div className="absolute right-4 top-14 z-30 w-36 rounded-lg border border-slate-200 bg-white py-1 text-left shadow-lg">
                          <button
                            type="button"
                            onClick={() => openEditItemModal(rowIdx)}
                            className="block w-full px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuIdx(null);
                              setRemarksModalOpen(true);
                            }}
                            className="block w-full px-3.5 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
                          >
                            View Remarks
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                  );
                })}
                </>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals Footer matching bottom-right alignment */}
          <div className="border-t border-slate-100 px-6 py-4">
            <div className="ml-auto max-w-[260px] space-y-2 text-[13px]">
              <div className="flex items-center justify-between text-slate-700">
                <span>Sub Total</span>
                <span className="font-medium text-slate-900">${subTotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  Commission ({commissionPct}%)
                  {!editingCommission ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCommissionInput(String(commissionPct));
                        setEditingCommission(true);
                      }}
                      className="text-[12px] font-semibold text-[#0f172a] underline hover:opacity-80 cursor-pointer"
                    >
                      Edit
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={commissionInput}
                        onChange={(e) => setCommissionInput(e.target.value)}
                        className="w-12 rounded border border-slate-300 px-1 py-0.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const v = parseFloat(commissionInput);
                          if (Number.isFinite(v) && v >= 0) setCommissionPct(v);
                          setEditingCommission(false);
                        }}
                        className="text-[11px] font-semibold text-emerald-600"
                      >
                        OK
                      </button>
                    </span>
                  )}
                </span>
                <span className="font-medium text-slate-900">${commissionUsd.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span className="inline-flex items-center gap-1">
                  GST (8%)
                  <Info className="h-3.5 w-3.5 text-slate-500" />
                </span>
                <span className="font-medium text-slate-900">${gstUsd.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between pt-1 text-[14px] font-bold text-slate-900">
                <span>Total</span>
                <span>${totalUsd.toFixed(2)}</span>
              </div>
              {status !== "PENDING_QUOTE" && (
                <div className="flex items-center justify-between text-[14px] font-bold text-slate-900">
                  <span>Total (MVR)</span>
                  <span>{totalMvr}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Invoices (visible when invoiced/paid/order placed) */}
      {false && (
        <div className="space-y-3">
          <h2 className="text-[18px] font-semibold text-slate-800">Invoices</h2>
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-slate-200/80 bg-white text-[12px] font-medium text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-3.5" />
                  <th className="px-4 py-3.5">Invoice No.</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Gst</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right" />
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setInvoiceExpanded((e) => !e)}
                      className="text-slate-500 hover:text-slate-800"
                    >
                      <ChevronRight
                        className={`h-4 w-4 transition-transform ${invoiceExpanded ? "rotate-90" : ""}`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">
                    INV/{req.orderNo.replace(/^SR\//, "")}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{(subTotal + commissionUsd).toFixed(2)}</td>
                  <td className="px-4 py-3.5 text-slate-700">{gstUsd.toFixed(2)}</td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">${totalUsd.toFixed(2)}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded border border-emerald-500 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-emerald-700">
                      {status === "INVOICED" ? "UNPAID" : "PAID"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        title="Print Invoice"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-accent)] text-white cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast("Payment receipt verified")}
                        title="View Receipt"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0f172a] hover:bg-slate-50 cursor-pointer"
                      >
                        <ReceiptText className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                {invoiceExpanded && (
                  <tr className="bg-slate-50/70">
                    <td colSpan={7} className="px-10 py-3">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>{req.productName}</span>
                        <span className="font-semibold text-slate-900">${totalUsd.toFixed(2)}</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section 2.5: Invoices & Customer Payment Proof */}
      {reqInvoice && (
        <div className="space-y-3">
          <h2 className="text-[18px] font-semibold text-slate-800">Invoices</h2>
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[12px] font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Invoice No.</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    <button
                      type="button"
                      onClick={() => setInvoiceExpanded((v) => !v)}
                      className="inline-flex items-center gap-1.5 hover:text-[#0f172a] cursor-pointer"
                    >
                      <ChevronDown
                        className={`h-4 w-4 text-slate-400 transition-transform ${
                          invoiceExpanded ? "rotate-0" : "-rotate-90"
                        }`}
                      />
                      <span>{reqInvoice.invoiceNo}</span>
                    </button>
                  </td>
                  <td className="px-4 py-3 tabular-nums">${reqInvoice.amountUsd.toFixed(2)}</td>
                  <td className="px-4 py-3 tabular-nums font-bold text-slate-900">${reqInvoice.amountUsd.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                        reqInvoice.status === "PAID"
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : reqInvoice.status === "PENDING_APPROVAL"
                          ? "border-amber-400 bg-amber-50 text-amber-800"
                          : "border-rose-300 bg-rose-50 text-rose-700"
                      }`}
                    >
                      {reqInvoice.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        title="Print Invoice"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0f172a] text-white hover:bg-[#1e293b] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        title="Print Receipt"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                      </button>
                      {reqInvoice.status !== "PAID" && (
                        <button
                          type="button"
                          disabled={approvingInv}
                          onClick={async () => {
                            setApprovingInv(true);
                            try {
                              await apiFetch(`/admin/invoices/${reqInvoice.id}/approve`, {
                                method: "POST",
                                body: JSON.stringify({ action: "APPROVE" }),
                              });
                              setReqInvoice((prev) => (prev ? { ...prev, status: "PAID" } : prev));
                              setStatus("PAID");
                              showToast("Payment approved.", "success");
                            } catch (err) {
                              showToast(err instanceof Error ? err.message : "Failed to approve payment.", "error");
                            } finally {
                              setApprovingInv(false);
                            }
                          }}
                          className="rounded-md bg-[#0f172a] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1e293b] disabled:opacity-50 cursor-pointer"
                        >
                          {approvingInv ? "Approving..." : "Approve Payment"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            {invoiceExpanded && (
            <div className="space-y-3 p-4">
              {reqInvoice.proofFileKey ? (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Customer Transfer Proof
                  </p>
                  <div className="inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {reqInvoice.proofFileKey.startsWith("data:image/") ||
                    reqInvoice.proofFileKey.startsWith("http") ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={reqInvoice.proofFileKey}
                        alt="Payment proof"
                        onClick={() => setPreviewProofUrl(reqInvoice.proofFileKey)}
                        className="h-full w-full cursor-pointer object-cover"
                      />
                    ) : (
                      <a
                        href={reqInvoice.proofFileKey}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-semibold text-sky-700 underline"
                      >
                        PDF
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No transfer proof uploaded by customer yet.</p>
              )}
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Item Name</th>
                      <th className="px-3 py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-3 py-2 text-slate-800">{req.productName}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-medium">${reqInvoice.amountUsd.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            )}
          </div>
        </div>
      )}

      {/* Section 3: Tracking (left) + Action Logs (right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-[18px] font-semibold text-slate-800">Tracking</h2>
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
            <div className="space-y-0">
              {QUOTE_STEPS.map((step, idx) => {
                const done = idx < completedSteps;
                const isLast = idx === QUOTE_STEPS.length - 1;
                let subtitle = step.pendingText;
                let timeLabel = "";
                if (idx === 0) {
                  subtitle = `Requested by ${req.customerName}`;
                  timeLabel = `${req.requestedAt}${req.time ? `, ${req.time}` : ""}`;
                } else if (done && idx === 1) {
                  subtitle = "Quotation ready by Admin";
                } else if (done) {
                  subtitle = `${step.title} completed`;
                }

                return (
                  <div key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
                    {!isLast && (
                      <span
                        className={`absolute left-[11px] top-7 bottom-1 w-[2px] ${
                          done ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                      />
                    )}
                    <div className="relative z-10 mt-0.5 shrink-0">
                      {done ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </span>
                      ) : (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-400 bg-white">
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold text-slate-900">{step.title}</p>
                      <p className="mt-0.5 text-[12px] text-slate-400">{subtitle}</p>
                      {timeLabel && <p className="text-[12px] text-slate-400">{timeLabel}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-slate-800">Action Logs</h2>
            <button
              type="button"
              onClick={() => setLogModalOpen(true)}
              className="rounded-md bg-[var(--brand-accent)] px-4 py-1.5 text-[13px] font-medium text-white shadow-xs transition cursor-pointer"
            >
              Add
            </button>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
            {logs.length === 0 ? (
              <p className="text-[13px] text-slate-500">No action logs found</p>
            ) : (
              <div className="space-y-3">
                {logs.map((l) => (
                  <div key={l.id} className="border-b border-slate-100 pb-3 last:border-none last:pb-0">
                    <p className="text-[13px] font-medium text-slate-800">{l.note}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {l.actor} · {l.createdAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Update Item/Link Modal */}
      {editItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-slate-900">Update Item/Link</h3>
              <button
                type="button"
                onClick={() => setEditItemModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveItemModal} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-500">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={modalProductInput}
                  onChange={(e) => setModalProductInput(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-[14px] text-slate-900 focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-500">
                    Brand
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Nike"
                    value={modalBrandInput}
                    onChange={(e) => setModalBrandInput(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-500">
                    Color
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Black"
                    value={modalColorInput}
                    onChange={(e) => setModalColorInput(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-500">
                    Size
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. M"
                    value={modalSizeInput}
                    onChange={(e) => setModalSizeInput(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-500">
                  Unit Price ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={modalPriceInput}
                  onChange={(e) => setModalPriceInput(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-[14px] text-slate-900 focus:border-[var(--brand-accent)] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">Unit price in dollar($)</p>
              </div>
              <label className="flex items-center gap-2 text-[13px] text-slate-700">
                <input
                  type="checkbox"
                  checked={modalAvailableInput}
                  onChange={(e) => setModalAvailableInput(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0f172a]"
                />
                Available?
              </label>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-md bg-[var(--brand-accent)] px-5 py-2 text-[13px] font-medium text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Request Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-slate-900">Reject Shopping Request</h3>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-500">
                  Reason / Remarks *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Dangerous Goods / Prohibited item"
                  value={rejectReasonInput}
                  onChange={(e) => setRejectReasonInput(e.target.value)}
                  className="w-full rounded-md border border-slate-300 p-3 text-[13px] text-slate-900 focus:border-[#D02126] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModalOpen(false)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="rounded-md bg-[#D02126] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#b51b20] disabled:opacity-60 cursor-pointer"
                >
                  Confirm Reject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Remarks Modal */}
      {remarksModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-slate-900">Item Remarks</h3>
              <button
                type="button"
                onClick={() => setRemarksModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 rounded-lg bg-slate-50 p-4 text-[13px] text-slate-700">
              {req.notes || "No remarks provided by customer."}
            </p>
          </div>
        </div>
      )}

      {/* Add Action Log Modal */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-slate-900">Add Action Log</h3>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddActionLog} className="mt-4 space-y-4">
              <textarea
                rows={3}
                required
                placeholder="Write internal action log..."
                value={logInput}
                onChange={(e) => setLogInput(e.target.value)}
                className="w-full rounded-md border border-slate-300 p-3 text-[13px] text-slate-900 focus:border-[var(--brand-accent)] focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Map Items Drawer */}
      {mapDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Map Items to Package</h2>
                <p className="text-xs text-slate-500">
                  Search warehouse package by local tracking no. or package no.
                </p>
                {status !== "PAID" && status !== "PURCHASED" && status !== "IN_WAREHOUSE" && (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                    Note: Map Items can only be performed after the customer&apos;s payment has been approved.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMapDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSearchPackage} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder="e.g. JNE-889201412 or PKG-ID-2026-0041"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={searchingPkg}
                className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
              >
                {searchingPkg ? "Searching..." : "Search"}
              </button>
            </form>

            {searchError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {searchError}
              </div>
            )}

            {foundPkg && (
              <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Matched Warehouse Package
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">{foundPkg.packageNo}</p>
                  <p className="text-xs text-slate-600">Tracking: {foundPkg.trackingNo}</p>
                </div>

                <label className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
                  <input
                    type="checkbox"
                    checked={itemChecked}
                    onChange={(e) => setItemChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0f172a]"
                  />
                  <span>
                    <strong className="block text-slate-900">{req.productName}</strong>
                    <span className="text-slate-500">
                      Qty: {req.qty} · Unit Price: ${unitPrice.toFixed(2)}
                    </span>
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleMapConfirm}
                  disabled={!itemChecked || mappingBusy}
                  className="w-full rounded-md bg-[var(--brand-accent)] py-2.5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  {mappingBusy ? "Mapping..." : "Confirm & Map Item"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {previewProofUrl && (
        <div
          onClick={() => setPreviewProofUrl(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewProofUrl}
            alt="Payment proof preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
