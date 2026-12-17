"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import {
  apiFetch,
  getPresignedViewUrl,
  hasAuthToken,
  uploadPackagePhotoToPresignedUrl,
} from "@/lib/api-client";
import { ADMIN_PACKAGES, AdminPackageRow } from "@/data/mock-admin";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { RightDrawer } from "@/components/RightDrawer";
import {
  ArrowRight,
  Check,
  Copy,
  FileText,
  Info,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Skull,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";

type ExtendedPkgDetail = AdminPackageRow & {
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
  createdByName?: string;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  photoKeys?: string[];
};

type PkgPieceInput = {
  id: string;
  weightKg: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
};

interface PkgItem {
  id: string;
  name: string;
  qty: number;
  amount: number;
}

interface ActionLogItem {
  id: string;
  title: string;
  message: string;
  user: string;
  at: string;
  resolved: boolean;
  attachments?: string[];
}

interface PackageChargeItem {
  id: string;
  label: string;
  amountUsd: number;
}

export default function AdminPackageDetailPage() {
  const params = useParams<{ id: string }>();
  const [pkg, setPkg] = useState<ExtendedPkgDetail>(
    () => ADMIN_PACKAGES.find((p) => p.id === params.id) ?? ADMIN_PACKAGES[0]
  );

  const [status, setStatus] = useState<string>(pkg.status);
  const [rack, setRack] = useState(pkg.rack);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");
  const [editTrackingNo, setEditTrackingNo] = useState(pkg.trackingNo);
  const [editCourier, setEditCourier] = useState(pkg.courierLocal || "JNE");
  const [allowCustomerItems, setAllowCustomerItems] = useState(true);
  const [editPieces, setEditPieces] = useState<PkgPieceInput[]>([
    {
      id: "pc-1",
      weightKg: String(pkg.weightKg || 1),
      lengthCm: String(pkg.lengthCm || 30),
      widthCm: String(pkg.widthCm || 22),
      heightCm: String(pkg.heightCm || 18),
    },
  ]);
  const [items, setItems] = useState<PkgItem[]>([
    { id: "i-1", name: "Biji Kopi Nusantara 1kg", qty: 2, amount: 11 },
  ]);
  const [documents, setDocuments] = useState<string[]>(
    pkg.invoiceReceived ? ["invoice-verified.pdf"] : []
  );

  const [logs, setLogs] = useState<ActionLogItem[]>([
    {
      id: "l-1",
      title: "Missing Documents",
      message: "Please upload item invoice",
      user: "Admin Indo",
      at: "26 Nov 2026, 09:15 AM",
      resolved: false,
    },
  ]);

  const [charges, setCharges] = useState<PackageChargeItem[]>([]);
  const [chargeModalOpen, setChargeModalOpen] = useState(false);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ package?: ExtendedPkgDetail; items?: PkgItem[] }>(`/admin/packages/${params.id}`)
      .then((res) => {
        if (res.package) {
          const p = res.package;
          setPkg(p);
          setStatus(p.status);
          setRack(p.rack);
          setEditTrackingNo(p.trackingNo || "");
          setEditCourier(p.courierLocal || "JNE");
          if (p.createdByName) setCreatedByName(p.createdByName);
          if (p.description) setRemarks(p.description);
          setEditPieces([
            {
              id: "pc-1",
              weightKg: String(p.weightKg || 1),
              lengthCm: String(p.lengthCm || 30),
              widthCm: String(p.widthCm || 22),
              heightCm: String(p.heightCm || 18),
            },
          ]);
          if (Array.isArray(p.photoKeys)) {
            setDocuments(p.photoKeys);
          }
        }
        if (Array.isArray(res.items)) {
          setItems(res.items);
        }
      })
      .catch(() => {
        apiFetch<{ items: AdminPackageRow[] }>("/admin/packages")
          .then((res) => {
            const found = res.items?.find((p) => p.id === params.id);
            if (found) {
              setPkg(found);
              setStatus(found.status);
              setRack(found.rack);
            }
          })
          .catch(() => {});
      });

    apiFetch<{
      charges?: Array<{ id: string; label: string; amount: number }>;
      logs?: Array<{ id: string; title: string; message: string; user: string; at: string; resolved: boolean }>;
    }>(`/admin/packages/${params.id}/extras`)
      .then((res) => {
        if (Array.isArray(res.charges)) {
          setCharges(res.charges.map((c) => ({ id: c.id, label: c.label, amountUsd: c.amount })));
        }
        if (Array.isArray(res.logs) && res.logs.length > 0) {
          setLogs(
            res.logs.map((l) => ({
              ...l,
              at: new Date(l.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
            }))
          );
        }
      })
      .catch(() => {});
  }, [params.id]);
  const [dangerousGood, setDangerousGood] = useState(false);
  const [remarks, setRemarks] = useState("Verified at Tangerang Hub");
  const [categories, setCategories] = useState("GENERAL CARGO");
  const [createdByName, setCreatedByName] = useState("Admin Indo");
  const [missingDocsResolved, setMissingDocsResolved] = useState(false);
  const [missingDocsError, setMissingDocsError] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionIssue, setActionIssue] = useState("Missing Documents");
  const [actionRemarks, setActionRemarks] = useState("");
  const [generatingOcr, setGeneratingOcr] = useState(false);
  const logAttachmentRef = useRef<HTMLInputElement>(null);
  const [activeLogIdForUpload, setActiveLogIdForUpload] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("1");
  const [newAmt, setNewAmt] = useState("15");
  const [addingItem, setAddingItem] = useState(false);

  const [newChargeLabel, setNewChargeLabel] = useState("Repacking Fee");
  const [newChargeAmount, setNewChargeAmount] = useState("3");

  function handleAddItem() {
    if (!newName.trim()) return;
    setItems([
      ...items,
      {
        id: `i-${Date.now()}`,
        name: newName.trim(),
        qty: Math.max(1, Number(newQty) || 1),
        amount: Math.max(0, Number(newAmt) || 0),
      },
    ]);
    setNewName("");
    setAddingItem(false);
  }

  function handleDownloadFormat() {
    const csv = "Item Name,Quantity,Amount (USD)\nExample Item,1,15.00\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "upload_items_template.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleAddCharge(e: FormEvent) {
    e.preventDefault();
    if (!newChargeLabel.trim()) return;
    const label = newChargeLabel.trim();
    const amountUsd = Number(newChargeAmount) || 0;
    if (hasAuthToken()) {
      try {
        const res = await apiFetch<{ id: string }>(`/admin/packages/${params.id}/charges`, {
          method: "POST",
          body: JSON.stringify({ label, amount: amountUsd }),
        });
        setCharges((prev) => [...prev, { id: res.id, label, amountUsd }]);
      } catch {
        return;
      }
    } else {
      setCharges((prev) => [...prev, { id: `ch-${Date.now()}`, label, amountUsd }]);
    }
    setChargeModalOpen(false);
  }

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }

  function handleCopied(lbl: string | undefined, val: string) {
    showToast(`Copied ${lbl || "Value"}: ${val}`, "neutral");
  }

  const normalizedStatus = status.toUpperCase().replace(/_/g, " ");
  const isLocked = normalizedStatus === "SHIP REQUESTED" || normalizedStatus === "SHIPPED";
  const canUpdateInfo = !["READY TO SEND", "READY TO SHIP", "SHIPPED", "SHIP REQUESTED", "DISCARDED"].includes(normalizedStatus);
  const needsItemsAlert = normalizedStatus === "IN REVIEW" || normalizedStatus === "ACTION REQUIRED";
  const customerEmail = pkg.customerEmail || "customer@example.mv";
  const customerPhone = pkg.customerPhone || "+62 811-1000-3339";
  const statusBadgeClass =
    normalizedStatus === "READY TO SEND" || normalizedStatus === "SHIP REQUESTED" || normalizedStatus === "SHIPPED"
      ? "border-emerald-400 bg-white text-emerald-700"
      : normalizedStatus === "ACTION REQUIRED" || normalizedStatus === "DISCARDED"
      ? "border-red-400 bg-white text-red-700"
      : "border-slate-400 bg-white text-slate-700";

  return (
    <div className="space-y-5">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />
      {needsItemsAlert && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          Please enter package items below.
        </div>
      )}

      {/* Top Header Card (matching Shopme) */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="inline-flex items-center gap-1.5 text-lg font-bold text-[var(--dark-main)]">
              <span>Package #:</span>
              <CopyableText
                value={pkg.packageNo}
                label="Package No"
                showIcon
                onCopied={handleCopied}
              />
            </h1>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClass}`}
            >
              {normalizedStatus}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <CopyableText
                value={pkg.customerName}
                label="Customer"
                className="font-semibold text-[var(--dark-main)]"
                onCopied={handleCopied}
              />
              <CopyableText
                value={pkg.suiteNo}
                label="Suite ID"
                display={`(${pkg.suiteNo})`}
                className="text-slate-500"
                onCopied={handleCopied}
              />
            </span>
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <CopyableText
                value={customerEmail}
                label="Email"
                onCopied={handleCopied}
              />
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <CopyableText
                value={customerPhone}
                label="Phone"
                onCopied={handleCopied}
              />
            </span>
            <a
              href={`https://wa.me/${customerPhone.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isLocked && (
            <Link
              href="/admin/shipments"
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white transition"
            >
              View Shipment
            </Link>
          )}
          {!isLocked && (
            <button
              type="button"
              onClick={() => setStatus("DISCARDED")}
              className="rounded-md bg-[#D02126] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#b51b20] cursor-pointer"
            >
              Discard
            </button>
          )}
        </div>
      </div>

      {/* Main Layout: 2-Column (READY TO SEND) vs Stacked + 50/50 Logs/Docs (IN REVIEW / SHIP REQUESTED) */}
      <div className={status === "READY TO SEND" ? "grid gap-5 lg:grid-cols-12" : "space-y-6"}>
        <div className={status === "READY TO SEND" ? "space-y-5 lg:col-span-7" : "space-y-6"}>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--dark-main)]">Package Details</h2>
              {canUpdateInfo && (
                <button
                  type="button"
                  onClick={() => setEditModalOpen(true)}
                  className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
                >
                  Update Information
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2.5 text-xs">
                  <div>
                    <p className="text-[11px] text-slate-400">{pkg.courierLocal} Tracking No.</p>
                    <CopyableText
                      value={pkg.trackingNo}
                      label="Tracking No"
                      showIcon
                      className="mt-0.5 tabular-nums font-semibold text-[var(--dark-main)]"
                      onCopied={handleCopied}
                    />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Weight</p>
                    <p className="mt-0.5 font-semibold text-[var(--dark-main)]">{pkg.weightKg}Kg</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Volumetric Weight</p>
                    <p className="mt-0.5 font-semibold text-[var(--dark-main)]">
                      {pkg.volWeightKg} Kg
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Dangerous Good</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[var(--dark-main)]">
                      <Skull className="h-3.5 w-3.5 text-slate-500" />
                      {dangerousGood ? "Yes" : "No"}
                    </p>
                  </div>
                </div>

                <Link
                  href="/admin/my-suite"
                  className={`flex min-w-[135px] flex-col justify-between rounded-md border px-3.5 py-3 text-xs transition-colors ${
                    needsItemsAlert
                      ? "border-red-300 bg-red-50/40 hover:border-red-400"
                      : "border-pink-300 bg-pink-50/30 hover:border-pink-400"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[var(--dark-main)]">{rack}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">Slot has 14 pkgs</p>
                </Link>
              </div>

              {/* 1 Piece Measurements */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-[var(--dark-main)]">1 Piece Measurements</p>
                <table className="mt-2 w-full border border-slate-200 text-left text-xs">
                  <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Weight</th>
                      <th className="px-3 py-2">Volumetric Weight (LxWxH)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-3 py-2">1</td>
                      <td className="px-3 py-2 font-semibold">{pkg.weightKg} kg</td>
                      <td className="px-3 py-2">
                        {pkg.volWeightKg} kg ({pkg.lengthCm || 30}cm x {pkg.widthCm || 22}cm x {pkg.heightCm || 18}cm)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 space-y-1 text-[11px] text-slate-500">
                <p>Categories: <strong className="text-[var(--dark-main)]">{categories}</strong></p>
                <p>Remarks: {remarks}</p>
                <p className="text-slate-400">
                  Created By {createdByName} on {pkg.receivedAt}
                </p>
              </div>
            </div>
          </div>

          {/* Package Items */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--dark-main)]">Package Items</h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadFormat}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:border-slate-300 cursor-pointer"
                >
                  Download format
                </button>
                <input
                  ref={bulkInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    const txt = await file.text();
                    const lines = txt.split(/\r?\n/).slice(1).filter(Boolean);
                    const imported: PkgItem[] = [];
                    for (const line of lines) {
                      const [nm, qStr, aStr] = line.split(",");
                      if (nm?.trim()) {
                        imported.push({
                          id: `i-${Date.now()}-${imported.length}`,
                          name: nm.trim(),
                          qty: Number(qStr) || 1,
                          amount: Number(aStr) || 0,
                        });
                      }
                    }
                    if (imported.length > 0) {
                      setItems((prev) => [...prev, ...imported]);
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={generatingOcr}
                  onClick={async () => {
                    if (!hasAuthToken()) {
                      showToast("Generate Items requires live backend session.", "warning");
                      return;
                    }
                    setGeneratingOcr(true);
                    try {
                      const res = await apiFetch<{ ok: boolean; raw?: string }>(
                        `/admin/packages/${params.id}/ocr-items`,
                        { method: "POST" }
                      );
                      const match = res.raw?.match(/\[[\s\S]*\]/);
                      if (match) {
                        const parsed = JSON.parse(match[0]) as Array<{
                          name?: string;
                          qty?: number;
                          amountUsd?: number;
                        }>;
                        const next = parsed
                          .filter((it) => it.name)
                          .map((it, idx) => ({
                            id: `ocr-${Date.now()}-${idx}`,
                            name: String(it.name),
                            qty: Math.max(1, Number(it.qty) || 1),
                            amount: Math.max(0, Number(it.amountUsd) || 0),
                          }));
                        if (next.length > 0) {
                          setItems((prev) => [...prev, ...next]);
                          showToast(`Generated ${next.length} item(s) from invoice.`, "success");
                        } else {
                          showToast("No items detected from invoice.", "warning");
                        }
                      } else {
                        showToast("OCR completed, please verify items.", "neutral");
                      }
                    } catch (err) {
                      showToast(
                        err instanceof Error ? err.message : "Failed to generate items from invoice.",
                        "error"
                      );
                    } finally {
                      setGeneratingOcr(false);
                    }
                  }}
                  className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:border-slate-300 disabled:opacity-50 cursor-pointer"
                >
                  {generatingOcr ? "Generating..." : "Generate Items"}
                </button>
                <button
                  type="button"
                  onClick={() => bulkInputRef.current?.click()}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:border-slate-300 cursor-pointer"
                >
                  Bulk Upload
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItemId(null);
                    setNewName("");
                    setNewQty("1");
                    setNewAmt("10");
                    setAddingItem((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Item
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              {addingItem && (
                <div className="mb-3 flex flex-wrap items-end gap-2 rounded-lg bg-[#f9f9ff] p-3 text-xs">
                  <input
                    type="text"
                    placeholder="Item Name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1.5"
                  />
                  <input
                    type="number"
                    placeholder="Amount ($)"
                    value={newAmt}
                    onChange={(e) => setNewAmt(e.target.value)}
                    className="w-24 rounded-md border border-slate-200 bg-white px-2 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (editingItemId) {
                        setItems((prev) =>
                          prev.map((it) =>
                            it.id === editingItemId
                              ? {
                                  ...it,
                                  name: newName.trim() || it.name,
                                  qty: Number(newQty) || 1,
                                  amount: Number(newAmt) || 0,
                                }
                              : it
                          )
                        );
                        setEditingItemId(null);
                        setAddingItem(false);
                      } else {
                        handleAddItem();
                      }
                    }}
                    className="rounded-md bg-[var(--brand-accent)] px-3.5 py-1.5 font-semibold text-white cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}

              {items.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">No item found</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Name.</th>
                      <th className="px-3 py-2.5">Quantity</th>
                      <th className="px-3 py-2.5">Amount</th>
                      <th className="px-3 py-2.5">Total</th>
                      <th className="px-3 py-2.5 text-right" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-[var(--dark-main)]">{item.name}</p>
                          <p className="text-[10px] text-slate-400">NA, NA</p>
                        </td>
                        <td className="px-3 py-2.5">{item.qty}</td>
                        <td className="px-3 py-2.5 tabular-nums">${item.amount.toFixed(2)}</td>
                        <td className="px-3 py-2.5 tabular-nums font-semibold">
                          ${(item.qty * item.amount).toFixed(2)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Edit Item"
                              onClick={() => {
                                setEditingItemId(item.id);
                                setNewName(item.name);
                                setNewQty(String(item.qty));
                                setNewAmt(String(item.amount));
                                setAddingItem(true);
                              }}
                              className="rounded-full bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              title="Delete Item"
                              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                              className="rounded-full bg-[#D02126] p-1.5 text-white hover:bg-[#b51b20] cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (READY TO SEND) or 50/50 Logs & Docs + Charges (IN REVIEW / SHIP REQUESTED) */}
        <div
          className={
            status === "READY TO SEND"
              ? "space-y-5 lg:col-span-5"
              : "grid grid-cols-1 gap-5 lg:grid-cols-2"
          }
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--dark-main)]">Action Logs</h3>
              <button
                type="button"
                onClick={() => {
                  setActionIssue("Missing Documents");
                  setActionRemarks("");
                  setActionModalOpen(true);
                }}
                className="rounded-md bg-[var(--brand-accent)] px-4 py-1.5 text-[13px] font-medium text-white cursor-pointer"
              >
                Add
              </button>
            </div>
            <input
              ref={logAttachmentRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file || !activeLogIdForUpload) return;
                const previewUrl = URL.createObjectURL(file);
                setLogs((prev) =>
                  prev.map((item) =>
                    item.id === activeLogIdForUpload
                      ? { ...item, attachments: [...(item.attachments ?? []), previewUrl] }
                      : item
                  )
                );
                showToast("Attachment added to action log.", "success");
              }}
            />
            <div className="mt-3 space-y-2.5 text-xs">
              {/* Missing Documents (ShopMe-style resolve + undo, requires items.length > 0) */}
              <div className="rounded-xl border border-slate-200 bg-[#f9f9ff] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--dark-main)]">
                    Missing Documents
                  </span>
                  {missingDocsResolved ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setMissingDocsError("");
                        if (hasAuthToken()) {
                          try {
                            await apiFetch(`/admin/packages/${params.id}/missing-docs`, {
                              method: "POST",
                              body: JSON.stringify({ resolved: false }),
                            });
                          } catch {}
                        }
                        setMissingDocsResolved(false);
                        setStatus("ACTION REQUIRED");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" /> Undo
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={async () => {
                        setMissingDocsError("");
                        if (items.length === 0) {
                          const msg = "Please add at least 1 Package Item before resolving.";
                          setMissingDocsError(msg);
                          showToast(msg, "error");
                          return;
                        }
                        if (hasAuthToken()) {
                          try {
                            await apiFetch(`/admin/packages/${params.id}/missing-docs`, {
                              method: "POST",
                              body: JSON.stringify({ resolved: true }),
                            });
                          } catch (err) {
                            setMissingDocsError(
                              err instanceof Error ? err.message : "Failed resolving missing docs"
                            );
                            return;
                          }
                        }
                        setMissingDocsResolved(true);
                        setStatus("READY TO SEND");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline cursor-pointer"
                    >
                      <Check className="h-3 w-3" /> Resolve
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-slate-500">
                  {missingDocsResolved
                    ? "Verified & marked Ready to Send"
                    : "Please upload/verify package items"}
                </p>
                {missingDocsError && (
                  <p className="mt-1 text-[11px] font-medium text-red-600">{missingDocsError}</p>
                )}
              </div>

              {logs.length === 0 ? (
                <p className="py-2 text-center text-slate-400">No additional logs</p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <button
                      type="button"
                      title={log.resolved ? "Click to revert" : "Click to resolved"}
                      onClick={() =>
                        setLogs((prev) =>
                          prev.map((l) => (l.id === log.id ? { ...l, resolved: !l.resolved } : l))
                        )
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        log.resolved
                          ? "border-emerald-500 bg-emerald-50 text-emerald-600"
                          : "border-slate-300 bg-white text-transparent hover:border-slate-400"
                      }`}
                    >
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="font-bold text-[var(--dark-main)]">{log.title}</p>
                      <p className="text-slate-600">{log.message}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {(log.attachments ?? []).map((att, idx) => (
                          <div
                            key={`${log.id}-att-${idx}`}
                            className="relative h-12 w-12 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={att} alt="Attachment" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              aria-label="Remove attachment"
                              onClick={() =>
                                setLogs((prev) =>
                                  prev.map((l) =>
                                    l.id === log.id
                                      ? {
                                          ...l,
                                          attachments: (l.attachments ?? []).filter(
                                            (_, i) => i !== idx
                                          ),
                                        }
                                      : l
                                  )
                                )
                              }
                              className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          title="Add attachment"
                          onClick={() => {
                            setActiveLogIdForUpload(log.id);
                            logAttachmentRef.current?.click();
                          }}
                          className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="pt-1 text-[11px] text-slate-400">
                        <p>{log.user}</p>
                        <p>{log.at}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--dark-main)]">Photos / Documents</h3>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setPhotoError("");
                  if (!hasAuthToken()) {
                    setDocuments((prev) => [...prev, file.name]);
                    return;
                  }
                  setUploadingPhoto(true);
                  try {
                    const objectKey = await uploadPackagePhotoToPresignedUrl(file);
                    const res = await apiFetch<{ photoKeys: string[] }>(`/admin/packages/${params.id}/photos`, {
                      method: "POST",
                      body: JSON.stringify({ objectKey }),
                    });
                    setDocuments(res.photoKeys ?? []);
                  } catch (err) {
                    const msg = err instanceof Error ? err.message : "Upload failed";
                    setPhotoError(msg);
                    showToast(msg, "error");
                  } finally {
                    setUploadingPhoto(false);
                  }
                }}
              />
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-accent)] px-4 py-1.5 text-[13px] font-medium text-white cursor-pointer disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" /> {uploadingPhoto ? "Uploading..." : "Upload"}
              </button>
            </div>
            {photoError && <p className="mt-2 text-[11px] font-medium text-red-600">{photoError}</p>}
            <div className="mt-3 space-y-2 text-xs">
              {documents.length === 0 ? (
                <p className="py-3 text-center text-slate-400">No photo / document found</p>
              ) : (
                documents.map((doc) => (
                  <button
                    key={doc}
                    type="button"
                    onClick={async () => {
                      if (!hasAuthToken() || !doc.includes("/")) return;
                      try {
                        const url = await getPresignedViewUrl(doc);
                        if (url) window.open(url, "_blank", "noopener,noreferrer");
                      } catch {}
                    }}
                    className="flex w-full items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-left hover:border-[var(--brand-accent)] cursor-pointer"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <span className="truncate tabular-nums text-slate-700">{doc.split("/").pop() || doc}</span>
                  </button>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Modal: Add Action Log (matching Shopme) */}
      {actionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!actionRemarks.trim()) return;
              if (hasAuthToken()) {
                try {
                  await apiFetch(`/admin/packages/${params.id}/logs`, {
                    method: "POST",
                    body: JSON.stringify({
                      title: actionIssue,
                      message: actionRemarks.trim(),
                    }),
                  });
                } catch {}
              }
              setLogs((prev) => [
                {
                  id: `l-${Date.now()}`,
                  title: actionIssue,
                  message: actionRemarks.trim(),
                  user: createdByName || "Admin Indo",
                  at: new Date().toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  }),
                  resolved: false,
                  attachments: [],
                },
                ...prev,
              ]);
              setActionModalOpen(false);
              showToast("Action log added.", "success");
            }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Action</h2>
              <button
                type="button"
                onClick={() => setActionModalOpen(false)}
                className="rounded-full bg-slate-100 p-1 text-slate-500 hover:bg-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">Select Issue *</label>
                <select
                  value={actionIssue}
                  onChange={(e) => setActionIssue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="Missing Documents">Missing Documents</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">Remarks *</label>
                <textarea
                  required
                  rows={3}
                  value={actionRemarks}
                  onChange={(e) => setActionRemarks(e.target.value)}
                  placeholder="Write something about how to resolve this issue"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Write something about how to resolve this issue
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!actionRemarks.trim()}
                className="rounded-md bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Drawer: Update Package Information (matching Shopme) */}
      <RightDrawer
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Update Information"
        widthClass="max-w-[600px]"
        footer={
          <button
            type="submit"
            form="pkg-update-info-form"
            className="rounded-md bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Update
          </button>
        }
      >
        <form
          id="pkg-update-info-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const totalW = Number(
              editPieces.reduce((sum, p) => sum + (Number(p.weightKg) || 0), 0).toFixed(2)
            );
            const first = editPieces[0];
            const l = Number(first?.lengthCm) || 0;
            const w = Number(first?.widthCm) || 0;
            const h = Number(first?.heightCm) || 0;
            const totalVol = Number(
              editPieces
                .reduce(
                  (sum, p) =>
                    sum +
                    ((Number(p.lengthCm) || 0) *
                      (Number(p.widthCm) || 0) *
                      (Number(p.heightCm) || 0)) /
                      6000,
                  0
                )
                .toFixed(2)
            );
            if (hasAuthToken()) {
              try {
                await apiFetch(`/admin/packages/${params.id}/update`, {
                  method: "POST",
                  body: JSON.stringify({
                    rackCode: rack,
                    localTrackingNo: editTrackingNo.trim(),
                    courierLocal: editCourier.trim(),
                    description: remarks.trim(),
                    categories,
                    actualWeightKg: totalW > 0 ? totalW : pkg.weightKg,
                    lengthCm: l,
                    widthCm: w,
                    heightCm: h,
                  }),
                });
              } catch {
                showToast("Failed to update package information.", "error");
                return;
              }
            }
            setPkg((prev) => ({
              ...prev,
              trackingNo: editTrackingNo.trim() || prev.trackingNo,
              courierLocal: editCourier.trim() || prev.courierLocal,
              weightKg: totalW > 0 ? totalW : prev.weightKg,
              lengthCm: l,
              widthCm: w,
              heightCm: h,
              volWeightKg: totalVol,
              description: remarks.trim(),
            }));
            setEditModalOpen(false);
            showToast("Package information updated.");
          }}
          className="space-y-5 text-xs"
        >
          {/* Top Row: Reference Tracking & Courier / Supplier */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Reference Tracking</label>
              <input
                type="text"
                value={editTrackingNo}
                onChange={(e) => setEditTrackingNo(e.target.value)}
                placeholder="Vendor tracking no."
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Tracking given by vendor, Like Shopee / Tokopedia tracking no.
              </p>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Select Courier / Supplier
              </label>
              <select
                value={editCourier}
                onChange={(e) => setEditCourier(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
              >
                <option value="JNE">JNE</option>
                <option value="J&T">J&amp;T Express</option>
                <option value="SiCepat">SiCepat</option>
                <option value="Shopee">Shopee, Indonesia</option>
                <option value="Tokopedia">Tokopedia, Indonesia</option>
                <option value="Lazada">Lazada, Indonesia</option>
                <option value="Blibli">Blibli, Indonesia</option>
              </select>
            </div>
          </div>

          {/* Middle Bordered Section: Piece(s) Actual Weight and Volumetric Weight */}
          <div className="rounded-lg border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-[var(--dark-main)]">
                Piece(s) Actual Weight and Volumetric Weight
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 border-b border-slate-100 pb-1.5">
              <span>Actual Weight</span>
              <span>Volumetric Weight</span>
            </div>

            <div className="space-y-3">
              {editPieces.map((pc, idx) => {
                const pieceVol = (
                  ((Number(pc.lengthCm) || 0) *
                    (Number(pc.widthCm) || 0) *
                    (Number(pc.heightCm) || 0)) /
                  6000
                ).toFixed(2);
                return (
                  <div key={pc.id} className="grid grid-cols-12 items-end gap-2">
                    <div className="col-span-1 pb-2 font-semibold text-slate-600">{idx + 1}.</div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-slate-500">Weight (KG)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={pc.weightKg}
                        onChange={(e) =>
                          setEditPieces((prev) =>
                            prev.map((x) => (x.id === pc.id ? { ...x, weightKg: e.target.value } : x))
                          )
                        }
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-slate-500">Length (CM)</label>
                      <input
                        type="number"
                        min="0"
                        value={pc.lengthCm}
                        onChange={(e) =>
                          setEditPieces((prev) =>
                            prev.map((x) => (x.id === pc.id ? { ...x, lengthCm: e.target.value } : x))
                          )
                        }
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-slate-500">Width (CM)</label>
                      <input
                        type="number"
                        min="0"
                        value={pc.widthCm}
                        onChange={(e) =>
                          setEditPieces((prev) =>
                            prev.map((x) => (x.id === pc.id ? { ...x, widthCm: e.target.value } : x))
                          )
                        }
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-slate-500">Height (CM)</label>
                      <input
                        type="number"
                        min="0"
                        value={pc.heightCm}
                        onChange={(e) =>
                          setEditPieces((prev) =>
                            prev.map((x) => (x.id === pc.id ? { ...x, heightCm: e.target.value } : x))
                          )
                        }
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-slate-500">Vol. Weight</label>
                      <p className="py-1.5 text-xs font-semibold tabular-nums text-[var(--dark-main)]">
                        {pieceVol} KG
                      </p>
                    </div>
                    <div className="col-span-1 flex justify-end pb-1">
                      {editPieces.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditPieces((prev) => prev.filter((x) => x.id !== pc.id))
                          }
                          className="rounded p-1 text-red-500 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  setEditPieces((prev) => [
                    ...prev,
                    { id: `pc-${Date.now()}`, weightKg: "1", lengthCm: "20", widthCm: "20", heightCm: "10" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-accent)] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Piece
              </button>
              <Info className="h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

          {/* Checkboxes stacked vertically */}
          <div className="space-y-2.5 text-xs text-slate-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCustomerItems}
                onChange={(e) => setAllowCustomerItems(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-accent)]"
              />
              <span>Allow customer to add items?</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={dangerousGood}
                onChange={(e) => setDangerousGood(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-accent)]"
              />
              <span>Dangerous Good?</span>
            </label>
          </div>

          {/* Remarks */}
          <div>
            <label className="mb-1 block font-medium text-slate-700">Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Warehouse notes / remarks..."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
        </form>
      </RightDrawer>

      {/* Modal: Add Package Charge */}
      {chargeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleAddCharge}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Add Package Charge</h2>
              <button
                type="button"
                onClick={() => setChargeModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Description *</label>
                <input
                  type="text"
                  required
                  value={newChargeLabel}
                  onChange={(e) => setNewChargeLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Amount (USD) *</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={newChargeAmount}
                  onChange={(e) => setNewChargeAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setChargeModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Add Charge
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
