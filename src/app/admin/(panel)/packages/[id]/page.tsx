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
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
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

  return (
    <div className="space-y-5">
      <Link
        href="/admin/packages"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[var(--brand-accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Packages
      </Link>

      {/* Top Header Card */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-[var(--dark-main)]">Package #: {pkg.packageNo}</h1>
            <span className="rounded-full border border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--brand-accent-dark)]">
              {status}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            <strong className="text-[var(--dark-main)]">{pkg.customerName}</strong> ({pkg.suiteNo}) ·
            customer@example.mv · +62 811-1000-3339
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/shipments"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)]"
          >
            View Shipment
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Label
          </button>
          <button
            type="button"
            onClick={() => setStatus("DISCARDED")}
            className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 cursor-pointer"
          >
            Discard
          </button>
        </div>
      </div>

      {/* Package Details Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--dark-main)]">Package Details</h2>
          <button
            type="button"
            onClick={() => setEditModalOpen(true)}
            className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
          >
            Update Information
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[11px] text-slate-400">{pkg.courierLocal} Tracking No.</p>
            <p className="mt-0.5 tabular-nums text-xs font-semibold text-[var(--dark-main)]">
              {pkg.trackingNo}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Weight</p>
            <p className="mt-0.5 text-xs font-semibold text-[var(--dark-main)]">{pkg.weightKg} kg</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Volumetric Weight</p>
            <p className="mt-0.5 text-xs font-semibold text-[var(--dark-main)]">{pkg.volWeightKg} kg</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Dangerous Good</p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--dark-main)]">
              <Skull className="h-3.5 w-3.5 text-slate-500" /> {dangerousGood ? "Yes" : "No"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/10 px-4 py-3 text-xs">
          <div>
            <p className="font-bold text-[var(--brand-accent-dark)]">Rack Slot: {rack}</p>
            <p className="text-[11px] text-emerald-700">Slot has 14 pkgs</p>
          </div>
          <Link
            href="/admin/my-suite"
            className="inline-flex items-center gap-1 font-semibold text-[var(--brand-accent-dark)]"
          >
            Move Rack <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Piece Measurements Sub-table */}
        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-700">1 Piece Measurements</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Weight</th>
                <th className="px-3 py-2">Volumetric Weight (LxWxH)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-2">1</td>
                <td className="px-3 py-2 font-semibold">{pkg.weightKg} kg</td>
                <td className="px-3 py-2">{pkg.volWeightKg} kg (30cm x 22cm x 18cm)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Remarks: {remarks} · Created By: Admin Indo on {pkg.receivedAt}
        </p>
      </div>

      {/* Package Items Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <h2 className="text-sm font-bold text-[var(--dark-main)]">Package Items</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadFormat}
              className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[var(--brand-accent)] cursor-pointer"
            >
              Download format (.csv)
            </button>
            <button
              type="button"
              onClick={() => setAddingItem((p) => !p)}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
        </div>

        {addingItem && (
          <div className="mb-3 flex flex-wrap items-end gap-2 rounded-xl bg-[#f9f9ff] p-3 text-xs">
            <input
              type="text"
              placeholder="Item Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
            />
            <input
              type="number"
              placeholder="Qty"
              value={newQty}
              onChange={(e) => setNewQty(e.target.value)}
              className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1.5"
            />
            <input
              type="number"
              placeholder="Amount ($)"
              value={newAmt}
              onChange={(e) => setNewAmt(e.target.value)}
              className="w-24 rounded-lg border border-slate-200 bg-white px-2 py-1.5"
            />
            <button
              type="button"
              onClick={handleAddItem}
              className="rounded-full bg-[var(--brand-accent)] px-4 py-1.5 font-semibold text-white cursor-pointer"
            >
              Save
            </button>
          </div>
        )}

        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
            <tr>
              <th className="px-3 py-2.5">Name</th>
              <th className="px-3 py-2.5">Quantity</th>
              <th className="px-3 py-2.5">Amount</th>
              <th className="px-3 py-2.5">Total</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-3 py-2.5 font-medium text-[var(--dark-main)]">{item.name}</td>
                <td className="px-3 py-2.5">{item.qty}</td>
                <td className="px-3 py-2.5 tabular-nums">${item.amount.toFixed(2)}</td>
                <td className="px-3 py-2.5 tabular-nums font-semibold">
                  ${(item.qty * item.amount).toFixed(2)}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="rounded-full bg-red-500 p-1.5 text-white cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Action Logs + Photos/Documents + Package Charges */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
              className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              Add
            </button>
          </div>
          <div className="mt-3 space-y-2.5 text-xs">
            {logs.map((log) => (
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
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
              className="inline-flex items-center gap-1 rounded-full bg-[var(--dark-main)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Upload className="h-3 w-3" /> {uploadingPhoto ? "Uploading..." : "Upload"}
            </button>
          </div>
          {photoError && <p className="mt-2 text-[11px] font-medium text-red-600">{photoError}</p>}
          <div className="mt-3 space-y-2 text-xs">
            {documents.length === 0 ? (
              <p className="text-slate-400">No invoice or photo uploaded yet</p>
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

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--dark-main)]">Package Charges</h3>
            <button
              type="button"
              onClick={() => setChargeModalOpen(true)}
              className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              Add New Charge
            </button>
          </div>
          {charges.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">No extra charges</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {charges.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#f9f9ff] px-3 py-2"
                >
                  <span className="font-medium text-[var(--dark-main)]">{c.label}</span>
                  <span className="tabular-nums font-bold text-[var(--brand-accent)]">
                    ${c.amountUsd.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Modal: Update Package Info */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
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
