"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch, API_BASE_URL, getStoredAuth, hasAuthToken } from "@/lib/api-client";
import { ADMIN_SHIPMENTS } from "@/data/mock-admin";
import {
  Download,
  FileSpreadsheet,
  Pencil,
  PlaneTakeoff,
  Plus,
  Trash2,
  X,
} from "lucide-react";

interface ExportBoxItem {
  id: string;
  label: string;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
  dimensions?: string;
  volWeightKg: number;
  massWeightKg: number;
  shipmentCount: number;
}

interface ExportDetailData {
  id: string;
  serial: string;
  mawb: string;
  dispatchDate: string;
  toCountry: string;
  status: "EXPORT GENERATED" | "SHIPMENTS DEPARTED";
  boxes: ExportBoxItem[];
}

function parseDims(box: ExportBoxItem) {
  if (
    box.lengthCm !== undefined &&
    box.breadthCm !== undefined &&
    box.heightCm !== undefined
  ) {
    return { l: box.lengthCm, b: box.breadthCm, h: box.heightCm };
  }
  const nums = (box.dimensions || "").match(/\d+(\.\d+)?/g) || [];
  return {
    l: Number(nums[0] || 0),
    b: Number(nums[1] || 0),
    h: Number(nums[2] || 0),
  };
}

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminExportDetailPage() {
  const params = useParams<{ id: string }>();
  const exportId = params?.id || "exp-1";

  const [detail, setDetail] = useState<ExportDetailData>({
    id: exportId,
    serial: "MS/ID/2611-09",
    mawb: "232-71503095",
    dispatchDate: "Dec 2, 2026, 9:24:50 AM",
    toCountry: "Indonesia",
    status: "EXPORT GENERATED",
    boxes: [
      {
        id: "bx-1",
        label: "Box 1",
        lengthCm: 60,
        breadthCm: 45,
        heightCm: 40,
        dimensions: "60 x 45 x 40",
        volWeightKg: 21.6,
        massWeightKg: 19.4,
        shipmentCount: ADMIN_SHIPMENTS.length,
      },
    ],
  });
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>("bx-1");
  const [shipments, setShipments] = useState<
    Array<{
      id: string;
      shipmentNo: string;
      trackingNo: string;
      courier: string;
      customerName: string;
      suiteNo: string;
      createdAt: string;
    }>
  >(
    ADMIN_SHIPMENTS.map((s) => ({
      id: s.id,
      shipmentNo: s.shipmentNo,
      trackingNo: s.trackingNo,
      courier: s.courier,
      customerName: s.customerName,
      suiteNo: s.suiteNo,
      createdAt: s.createdAt,
    }))
  );

  // Modals
  const [mawbModalOpen, setMawbModalOpen] = useState(false);
  const [mawbInput, setMawbInput] = useState(detail.mawb);
  const [editingBox, setEditingBox] = useState<{
    id: string;
    label: string;
    lengthCm: string;
    breadthCm: string;
    heightCm: string;
    volWeightKg: string;
    massWeightKg: string;
  } | null>(null);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ export?: ExportDetailData }>(`/admin/exports/${exportId}`)
      .then((res) => {
        if (res.export) {
          const parsedBoxes = Array.isArray(res.export.boxes) ? res.export.boxes : [];
          setDetail({
            id: res.export.id,
            serial: res.export.serial,
            mawb: res.export.mawb,
            dispatchDate: res.export.dispatchDate,
            toCountry: res.export.toCountry || "Indonesia",
            status: res.export.status,
            boxes: parsedBoxes,
          });
          setMawbInput(res.export.mawb);
          if (parsedBoxes.length > 0) {
            setSelectedBoxId(parsedBoxes[0].id);
          }
        }
      })
      .catch(() => {});

    apiFetch<{
      shipments?: Array<{
        id: string;
        shipmentNo: string;
        trackingCode: string;
        courier: string;
        courierAwb: string;
        customerName: string;
        suiteNo: string;
        createdAt: string;
      }>;
    }>("/admin/shipments?limit=50")
      .then((res) => {
        if (Array.isArray(res.shipments) && res.shipments.length > 0) {
          setShipments(
            res.shipments.map((s) => ({
              id: s.id,
              shipmentNo: s.shipmentNo,
              trackingNo: s.courierAwb || s.trackingCode,
              courier: s.courier,
              customerName: s.customerName,
              suiteNo: s.suiteNo,
              createdAt: new Date(s.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            }))
          );
        }
      })
      .catch(() => {});
  }, [exportId]);

  async function persistExport(nextMawb?: string, nextBoxes?: ExportBoxItem[]) {
    if (!hasAuthToken()) return;
    try {
      await apiFetch(`/admin/exports/${detail.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...(nextMawb !== undefined ? { mawb: nextMawb } : {}),
          ...(nextBoxes !== undefined ? { boxes: nextBoxes } : {}),
        }),
      });
    } catch {
      // keep optimistic UI if offline/non-superadmin
    }
  }

  async function handleSaveMawb(e: FormEvent) {
    e.preventDefault();
    const trimmed = mawbInput.trim();
    if (!trimmed) return;
    setDetail((prev) => ({ ...prev, mawb: trimmed }));
    setMawbModalOpen(false);
    await persistExport(trimmed, undefined);
  }

  async function handleMarkDeparted() {
    if (hasAuthToken()) {
      try {
        await apiFetch(`/admin/exports/${detail.id}/departed`, { method: "POST" });
      } catch {
        // ignore if mock
      }
    }
    setDetail((prev) => ({ ...prev, status: "SHIPMENTS DEPARTED" }));
  }

  async function handleDownloadRbManifest() {
    const filename = `rb-export-${detail.serial.replace(/[^a-zA-Z0-9_-]+/g, "-")}.csv`;
    if (hasAuthToken()) {
      try {
        const { accessToken } = getStoredAuth();
        const res = await fetch(`${API_BASE_URL}/admin/exports/manifest`, {
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        });
        if (res.ok) {
          downloadCsv(filename, await res.text());
          return;
        }
      } catch {
        // fallback below
      }
    }
    const header =
      "reference_no,medium,content,quantity,amount,currency_id,length,width,height,weight,partner,receiver_identifier,receiver_type,receiver_full_name,receiver_contact_country_code,receiver_contact_number,receiver_location,receiver_address_name,receiver_postal_code\n";
    const rows = shipments
      .map(
        (s) =>
          `"${s.trackingNo || s.shipmentNo}","Air","GENERAL GOODS",1,"0.00","Usd",0,0,0,1,"Redbox Indonesia","${s.suiteNo}","Individual","${s.customerName}","mv","","Maldives","",""`
      )
      .join("\n");
    downloadCsv(filename, header + rows);
  }

  function handleDownloadBoxesExport() {
    const header = "Serial,MAWB,Box,LengthCm,BreadthCm,HeightCm,VolWeightKg,MassWeightKg,Shipments\n";
    const rows = detail.boxes
      .map((b) => {
        const d = parseDims(b);
        return `"${detail.serial}","${detail.mawb}","${b.label}",${d.l},${d.b},${d.h},${b.volWeightKg},${b.massWeightKg},${b.shipmentCount}`;
      })
      .join("\n");
    downloadCsv(`export-${detail.serial.replace(/[^a-zA-Z0-9_-]+/g, "-")}.csv`, header + rows);
  }

  function handleDownloadPackingList() {
    const header = "Serial,MAWB,ShipmentNo,TrackingNo,Courier,Customer,SuiteNo,Date\n";
    const rows = shipments
      .map(
        (s) =>
          `"${detail.serial}","${detail.mawb}","${s.shipmentNo}","${s.trackingNo}","${s.courier}","${s.customerName}","${s.suiteNo}","${s.createdAt}"`
      )
      .join("\n");
    downloadCsv(`packing-list-${detail.serial.replace(/[^a-zA-Z0-9_-]+/g, "-")}.csv`, header + rows);
  }

  async function handleSaveBoxEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingBox) return;
    const l = Number(editingBox.lengthCm) || 0;
    const b = Number(editingBox.breadthCm) || 0;
    const h = Number(editingBox.heightCm) || 0;
    const vol = Number(editingBox.volWeightKg) || Math.round(((l * b * h) / 5000) * 100) / 100;
    const mass = Number(editingBox.massWeightKg) || 0;

    const nextBoxes = detail.boxes.map((bx) =>
      bx.id === editingBox.id
        ? {
            ...bx,
            label: editingBox.label.trim() || bx.label,
            lengthCm: l,
            breadthCm: b,
            heightCm: h,
            dimensions: `${l} x ${b} x ${h}`,
            volWeightKg: vol,
            massWeightKg: mass,
          }
        : bx
    );
    setDetail((prev) => ({ ...prev, boxes: nextBoxes }));
    setEditingBox(null);
    await persistExport(undefined, nextBoxes);
  }

  async function handleAddBox() {
    const nextIdx = detail.boxes.length + 1;
    const nextBox: ExportBoxItem = {
      id: `bx-${Date.now()}`,
      label: `Box ${nextIdx}`,
      lengthCm: 0,
      breadthCm: 0,
      heightCm: 0,
      dimensions: "0 x 0 x 0",
      volWeightKg: 0,
      massWeightKg: 0,
      shipmentCount: 0,
    };
    const nextBoxes = [...detail.boxes, nextBox];
    setDetail((prev) => ({ ...prev, boxes: nextBoxes }));
    await persistExport(undefined, nextBoxes);
  }

  async function handleDeleteBox(boxId: string) {
    const nextBoxes = detail.boxes.filter((b) => b.id !== boxId);
    setDetail((prev) => ({ ...prev, boxes: nextBoxes }));
    if (selectedBoxId === boxId) setSelectedBoxId(null);
    await persistExport(undefined, nextBoxes);
  }

  const totalShipments =
    detail.boxes.reduce((sum, b) => sum + (b.shipmentCount || 0), 0) || shipments.length;
  const selectedBox = detail.boxes.find((b) => b.id === selectedBoxId) || null;

  return (
    <div className="space-y-6">
      {/* Header (no outer card, matching Shopme) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-[var(--dark-main)]">{detail.serial}</h1>
          <p className="text-xs text-slate-600">
            MAWB: <strong className="text-[var(--dark-main)]">{detail.mawb}</strong>
          </p>
          <p className="text-xs text-slate-600">REDBOX INDONESIA, {detail.toCountry}</p>
          <p className="text-xs text-slate-600">
            {detail.boxes.length} Box / {totalShipments} Shipments
          </p>
          <p className="text-xs text-slate-400">Created at {detail.dispatchDate}</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span
            className={`rounded border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
              detail.status === "SHIPMENTS DEPARTED"
                ? "border-emerald-400 bg-white text-emerald-700"
                : "border-sky-400 bg-white text-sky-700"
            }`}
          >
            {detail.status}
          </span>
          <button
            type="button"
            onClick={() => {
              setMawbInput(detail.mawb);
              setMawbModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[var(--dark-main)] hover:border-slate-300 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
            Update MAWB
          </button>
        </div>
      </div>

      {/* Action Row (4 rounded-md buttons) */}
      <div className="flex flex-wrap items-center gap-2.5">
        {detail.status !== "SHIPMENTS DEPARTED" && (
          <button
            type="button"
            onClick={handleMarkDeparted}
            title="Depart from Origin"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
          >
            <PlaneTakeoff className="h-3.5 w-3.5" />
            Update to Departed
          </button>
        )}
        <button
          type="button"
          onClick={handleDownloadBoxesExport}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[var(--dark-main)] hover:border-slate-300 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
        <button
          type="button"
          onClick={handleDownloadRbManifest}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          RB Export
        </button>
        <button
          type="button"
          onClick={handleDownloadPackingList}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[var(--dark-main)] hover:border-slate-300 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Packing List
        </button>
      </div>

      {/* 2-Column Layout: Boxes (Left) & Box Shipments (Right) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          {detail.boxes.map((bx) => {
            const d = parseDims(bx);
            const isSelected = bx.id === selectedBoxId;
            return (
              <div
                key={bx.id}
                onClick={() => setSelectedBoxId(bx.id)}
                className={`rounded-xl border-2 bg-white p-4 shadow-sm transition-colors cursor-pointer ${
                  isSelected
                    ? "border-sky-500"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--dark-main)]">{bx.label}</span>
                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      title="Edit Box"
                      onClick={() =>
                        setEditingBox({
                          id: bx.id,
                          label: bx.label,
                          lengthCm: String(d.l),
                          breadthCm: String(d.b),
                          heightCm: String(d.h),
                          volWeightKg: String(bx.volWeightKg || 0),
                          massWeightKg: String(bx.massWeightKg || 0),
                        })
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      title="Delete Box"
                      onClick={() => handleDeleteBox(bx.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                  <p className="text-[11px] text-slate-400">Dimension (LxBxH)</p>
                  <p className="font-medium text-[var(--dark-main)]">
                    {d.l} x {d.b} x {d.h}
                  </p>
                  <p>
                    Vol Weight:{" "}
                    <span className="font-medium text-[var(--dark-main)]">
                      {bx.volWeightKg ? `${bx.volWeightKg} kg` : "-"}
                    </span>
                  </p>
                  <p>
                    Mass Weight:{" "}
                    <span className="font-medium text-[var(--dark-main)]">
                      {bx.massWeightKg ? `${bx.massWeightKg} kg` : "-"}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleAddBox}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add New Box
          </button>
        </div>

        <div className="lg:col-span-8 space-y-2.5">
          <h3 className="text-sm font-bold text-[var(--dark-main)]">
            {selectedBox ? `${selectedBox.label} Shipments` : "Box Shipments"}
          </h3>
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {!selectedBox ? (
              <div className="px-5 py-16 text-center text-xs text-slate-500">
                Please select a box
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-[#f9f9ff] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Shipment No.</th>
                      <th className="px-4 py-3">Tracking No.</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {shipments.map((s) => (
                      <tr key={s.id} className="hover:bg-[#f9f9ff]">
                        <td className="px-4 py-3 font-semibold text-[var(--dark-main)]">
                          <Link href={`/admin/shipments/${s.id}`} className="hover:underline">
                            {s.shipmentNo}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[var(--dark-main)]">{s.trackingNo}</p>
                          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {s.courier}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[var(--dark-main)]">{s.customerName}</p>
                          <p className="text-[11px] text-slate-400">{s.suiteNo}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-500">{s.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Update MAWB */}
      {mawbModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSaveMawb}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Update MAWB</h2>
              <button
                type="button"
                onClick={() => setMawbModalOpen(false)}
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
                value={mawbInput}
                onChange={(e) => setMawbInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMawbModalOpen(false)}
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

      {/* Modal: Update Box Details */}
      {editingBox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSaveBoxEdit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Update Box Details</h2>
              <button
                type="button"
                onClick={() => setEditingBox(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-medium text-slate-600">Label *</label>
                <input
                  type="text"
                  required
                  value={editingBox.label}
                  onChange={(e) => setEditingBox({ ...editingBox, label: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Length (CM) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editingBox.lengthCm}
                  onChange={(e) => setEditingBox({ ...editingBox, lengthCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Breadth (CM) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editingBox.breadthCm}
                  onChange={(e) => setEditingBox({ ...editingBox, breadthCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">Height (CM) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editingBox.heightCm}
                  onChange={(e) => setEditingBox({ ...editingBox, heightCm: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-600">
                  Volumetric Weight (KG)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingBox.volWeightKg}
                  onChange={(e) => setEditingBox({ ...editingBox, volWeightKg: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block font-medium text-slate-600">
                  Mass Weight (KG)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingBox.massWeightKg}
                  onChange={(e) => setEditingBox({ ...editingBox, massWeightKg: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBox(null)}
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
    </div>
  );
}
