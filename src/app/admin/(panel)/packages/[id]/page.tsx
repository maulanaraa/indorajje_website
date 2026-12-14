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
import { ADMIN_PACKAGES, ADMIN_RACKS, AdminPackageRow } from "@/data/mock-admin";
import {
  ArrowRight,
  Check,
  FileText,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Skull,
  Trash2,
  Upload,
  X,
} from "lucide-react";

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
}

interface PackageChargeItem {
  id: string;
  label: string;
  amountUsd: number;
}

export default function AdminPackageDetailPage() {
  const params = useParams<{ id: string }>();
  const [pkg, setPkg] = useState<AdminPackageRow>(
    () => ADMIN_PACKAGES.find((p) => p.id === params.id) ?? ADMIN_PACKAGES[0]
  );

  const [status, setStatus] = useState<string>(pkg.status);
  const [rack, setRack] = useState(pkg.rack);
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
    apiFetch<{ package?: AdminPackageRow & { photoKeys?: string[] }; items?: PkgItem[] }>(`/admin/packages/${params.id}`)
      .then((res) => {
        if (res.package) {
          setPkg(res.package);
          setStatus(res.package.status);
          setRack(res.package.rack);
          if (Array.isArray(res.package.photoKeys)) {
            setDocuments(res.package.photoKeys);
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

  const isLocked = status === "SHIP REQUESTED" || status === "SHIPPED";
  const needsItemsAlert = status === "IN REVIEW" || status === "ACTION REQUIRED";
  const statusBadgeClass =
    status === "READY TO SEND" || status === "SHIP REQUESTED" || status === "SHIPPED"
      ? "border-emerald-400 bg-white text-emerald-700"
      : status === "ACTION REQUIRED" || status === "DISCARDED"
      ? "border-red-400 bg-white text-red-700"
      : "border-slate-400 bg-white text-slate-700";

  return (
    <div className="space-y-5">
      {needsItemsAlert && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          Please enter package items below.
        </div>
      )}

      {/* Top Header Card (matching Shopme) */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-[var(--dark-main)]">Package #: {pkg.packageNo}</h1>
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClass}`}
            >
              {status}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            <strong className="text-[var(--dark-main)]">{pkg.customerName}</strong> ({pkg.suiteNo}) ·
            customer@example.mv · +62 811-1000-3339
          </p>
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
              {!isLocked && (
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
                    <p className="mt-0.5 tabular-nums font-semibold text-[var(--dark-main)]">
                      {pkg.trackingNo}
                    </p>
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
                      <td className="px-3 py-2">{pkg.volWeightKg} kg (30cm x 22cm x 18cm)</td>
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
                onClick={async () => {
                  if (hasAuthToken()) {
                    try {
                      await apiFetch(`/admin/packages/${params.id}/logs`, {
                        method: "POST",
                        body: JSON.stringify({
                          title: "Verified",
                          message: "Invoice matched with package items",
                        }),
                      });
                    } catch {}
                  }
                  setLogs([
                    {
                      id: `l-${Date.now()}`,
                      title: "Verified",
                      message: "Invoice matched with package items",
                      user: "Admin Indo",
                      at: "Just now",
                      resolved: true,
                    },
                    ...logs,
                  ]);
                }}
                className="rounded-md bg-[var(--brand-accent)] px-4 py-1.5 text-[13px] font-medium text-white cursor-pointer"
              >
                Add
              </button>
            </div>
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
                          setMissingDocsError("Please add at least 1 Package Item before resolving.");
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
                  <div key={log.id} className="rounded-xl border border-slate-100 bg-[#f9f9ff] p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--dark-main)]">{log.title}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setLogs((prev) =>
                            prev.map((l) => (l.id === log.id ? { ...l, resolved: !l.resolved } : l))
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-accent)] cursor-pointer"
                      >
                        {log.resolved ? (
                          <>
                            <RotateCcw className="h-3 w-3" /> Revert
                          </>
                        ) : (
                          <>
                            <Check className="h-3 w-3" /> Resolve
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-0.5 text-slate-600">{log.message}</p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {log.user} · {log.at}
                    </p>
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
                    setPhotoError(err instanceof Error ? err.message : "Upload failed");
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

      {/* Modal: Update Package Info */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (hasAuthToken()) {
                try {
                  await apiFetch(`/admin/packages/${params.id}/update`, {
                    method: "POST",
                    body: JSON.stringify({
                      rackCode: rack,
                      description: remarks,
                      categories,
                    }),
                  });
                } catch {}
              }
              setEditModalOpen(false);
            }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Update Package Information</h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-600">Rack Slot</label>
                <select
                  value={rack}
                  onChange={(e) => setRack(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {ADMIN_RACKS.map((r) => (
                    <option key={r.id} value={r.label}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Categories</label>
                <select
                  value={categories}
                  onChange={(e) => setCategories(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="GENERAL CARGO">GENERAL CARGO</option>
                  <option value="FASHION & APPAREL">FASHION &amp; APPAREL</option>
                  <option value="COSMETICS & SKINCARE">COSMETICS &amp; SKINCARE</option>
                  <option value="ELECTRONICS">ELECTRONICS</option>
                  <option value="FOOD & BEVERAGES">FOOD &amp; BEVERAGES</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dangerousGood}
                  onChange={(e) => setDangerousGood(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-accent)]"
                />
                <span>Contains Dangerous Goods?</span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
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
