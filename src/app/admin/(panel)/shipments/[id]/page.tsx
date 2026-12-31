"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import {
  apiFetch,
  getPresignedViewUrl,
  getStoredAuth,
  hasAuthToken,
  uploadPackagePhotoToPresignedUrl,
} from "@/lib/api-client";
import { ADMIN_PACKAGES, ADMIN_SHIPMENTS, AdminShipmentRow } from "@/data/mock-admin";
import { CopyableText } from "@/components/CopyableText";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import { RightDrawer } from "@/components/RightDrawer";
import {
  createCommercialInvoicePreviewUrl,
  generateCommercialInvoicePdf,
  type CommercialInvoiceData,
  type CommercialInvoiceItem,
} from "@/lib/commercial-invoice-pdf";
import {
  createShippingLabelPreviewUrl,
  generateShippingLabelPdf,
  type ShippingLabelData,
} from "@/lib/shipping-label-pdf";
import {
  createFreightInvoicePreviewUrl,
  generateFreightInvoicePdf,
  type FreightInvoiceData,
} from "@/lib/freight-invoice-pdf";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Info,
  Lock,
  Plus,
  Printer,
  Trash2,
  Unlock,
  Upload,
  X,
} from "lucide-react";

const TIMELINE_STEPS = [
  "Ship Requested",
  "Payment Pending",
  "Payment Approval Pending",
  "Payment Approved",
  "Label Generated",
  "Ready to Ship",
  "Departed from Origin",
];

type ShipmentDetailResponse = {
  shipment: {
    id: string;
    shipmentNo: string;
    trackingCode: string;
    courier: string;
    courierAwb: string;
    toCountry: string;
    totalWeightKg: number;
    shippingFeeUsd: number;
    status: string;
    payment: string;
    locked: boolean;
    createdAt: string;
    invoiceId: string;
    invoiceNo: string;
    photoKeys?: string[];
    pieces?: Array<{ weightKg: number; lengthCm: number; widthCm: number; heightCm: number }>;
  };
  billTo: {
    company: string;
    name: string;
    email: string;
    phone: string;
    suiteNo: string;
    addressLine: string;
    city: string;
    postalCode: string;
    country: string;
  };
  packages: Array<{
    id: string;
    packageNo: string;
    trackingNo: string;
    courier: string;
    actualWeightKg: number;
    volWeightKg: number;
    declaredValueUsd: number;
    description: string;
    categories?: string;
    rackCode: string;
  }>;
  items: CommercialInvoiceItem[];
};

export default function AdminShipmentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isSuperAdmin = getStoredAuth().user?.role === "SUPER_ADMIN";
  const [sh, setSh] = useState<AdminShipmentRow & { invoiceId?: string; invoiceNo?: string; totalWeightKg?: number; shippingFeeUsd?: number }>(
    () => ADMIN_SHIPMENTS.find((s) => s.id === params.id) ?? ADMIN_SHIPMENTS[0]
  );
  const [detail, setDetail] = useState<ShipmentDetailResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [approved, setApproved] = useState(sh.payment === "PAID");
  const [actionBusy, setActionBusy] = useState(false);
  const [locked, setLocked] = useState(true);
  const [logs, setLogs] = useState([
    { id: "sl-1", text: "Shipment created from consolidated packages", at: "26 Nov 2026, 09:20" },
  ]);
  const [photos, setPhotos] = useState<string[]>(["shipment-scale-photo.jpg"]);
  const [raiseModalOpen, setRaiseModalOpen] = useState(false);
  const [freightChargeUsd, setFreightChargeUsd] = useState<string>(String(sh.shippingFeeUsd ?? 14.5));
  const [codEnabled, setCodEnabled] = useState(false);
  const [consolidationEnabled, setConsolidationEnabled] = useState(false);
  const [boxSize, setBoxSize] = useState<"SMALL" | "MEDIUM" | "LARGE">("MEDIUM");
  const [miscEnabled, setMiscEnabled] = useState(false);
  const [miscAmountIdr, setMiscAmountIdr] = useState("0");
  const [miscDesc, setMiscDesc] = useState("");
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [taxAmountIdr, setTaxAmountIdr] = useState("0");
  const [discountEnabled, setDiscountEnabled] = useState(false);
  const [discountPct, setDiscountPct] = useState("0");
  const [packageContents, setPackageContents] = useState("");
  const [shipmentDate, setShipmentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [raisingBusy, setRaisingBusy] = useState(false);
  const [raiseToast, setRaiseToast] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<FloatingToastVariant>("success");
  const [updateInfoOpen, setUpdateInfoOpen] = useState(false);
  const [updatingPieces, setUpdatingPieces] = useState(false);
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [trackingAwbInput, setTrackingAwbInput] = useState("");
  const [trackingStatusInput, setTrackingStatusInput] = useState<
    "WAREHOUSE_RECEIVED" | "IN_TRANSIT" | "CUSTOMS_CLEARANCE" | "OUT_FOR_DELIVERY" | "DELIVERED" | "EXCEPTION_HOLD"
  >("IN_TRANSIT");
  const [trackingLocationInput, setTrackingLocationInput] = useState("Tangerang Warehouse, ID");
  const [trackingDescInput, setTrackingDescInput] = useState("");
  const [trackingSaving, setTrackingSaving] = useState(false);
  const [piecesList, setPiecesList] = useState<
    Array<{ id: string; weightKg: string; lengthCm: string; widthCm: string; heightCm: string }>
  >([
    {
      id: "sp-1",
      weightKg: String(sh.totalWeightKg ?? 4.5),
      lengthCm: "35",
      widthCm: "28",
      heightCm: "22",
    },
  ]);
  const [pdfPreview, setPdfPreview] = useState<{
    title: string;
    subtitle: string;
    url: string;
    onDownload: () => void | Promise<void>;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (pdfPreview?.url) {
        URL.revokeObjectURL(pdfPreview.url);
      }
    };
  }, [pdfPreview]);

  async function openShippingLabelPreview(singlePieceIndex?: number) {
    const items = detail?.items ?? [];
    const totalDeclared =
      items.length > 0
        ? items.reduce((s, it) => s + (it.totalAmountUsd || 0), 0)
        : 120;
    const totalPieces = Math.max(1, detail?.packages?.length ?? sh.packagesCount ?? 1);
    const pkgCategories = (detail?.packages ?? [])
      .flatMap((p) => (p.categories || "").split(","))
      .map((s) => s.trim())
      .filter(Boolean);
    const categories = pkgCategories.length > 0 ? pkgCategories : ["General Cargo"];

    const labelData: ShippingLabelData = {
      courier: detail?.shipment.courier || sh.courier,
      trackingNumber: detail?.shipment.courierAwb || detail?.shipment.trackingCode || sh.trackingNo,
      destinationCountry: detail?.shipment.toCountry || sh.toCountry,
      weightKg: detail?.shipment.totalWeightKg ?? sh.totalWeightKg ?? 4.5,
      dimensionsCm: "35 X 28 X 22",
      declaredValueUsd: totalDeclared,
      totalPieces,
      reference: sh.shipmentNo,
      toName: detail?.billTo.name || sh.customerName,
      toAddressLines: detail?.billTo
        ? [
            detail.billTo.addressLine,
            [detail.billTo.city, detail.billTo.postalCode].filter(Boolean).join(" "),
            detail.billTo.country,
          ].filter(Boolean)
        : ["H. Orchid Magu", sh.toCountry],
      toPhone: detail?.billTo.phone || "+960 778-9012",
      categories,
    };

    const url = await createShippingLabelPreviewUrl(labelData, singlePieceIndex);
    setPdfPreview({
      title: `Shipping Label Preview — ${sh.shipmentNo}`,
      subtitle: singlePieceIndex
        ? `Piece ${singlePieceIndex}/${totalPieces} · Format Thermal 100×150mm`
        : `Semua Koli (${totalPieces} halaman) · Format Thermal 100×150mm`,
      url,
      onDownload: () =>
        generateShippingLabelPdf(
          labelData,
          `Shipping_Label_${sh.shipmentNo}${singlePieceIndex ? `_P${singlePieceIndex}` : ""}`,
          singlePieceIndex
        ),
    });
  }

  useEffect(() => {
    if (!hasAuthToken()) {
      setLoading(false);
      return;
    }
    apiFetch<ShipmentDetailResponse>(`/admin/shipments/${params.id}`)
      .then((res) => {
        if (res?.shipment) {
          setDetail(res);
          setSh({
            id: res.shipment.id,
            shipmentNo: res.shipment.shipmentNo,
            trackingNo: res.shipment.courierAwb || res.shipment.trackingCode,
            courier: res.shipment.courier as AdminShipmentRow["courier"],
            customerName: res.billTo.name,
            suiteNo: res.billTo.suiteNo,
            toCountry: res.shipment.toCountry,
            createdAt: res.shipment.createdAt,
            status: res.shipment.status as AdminShipmentRow["status"],
            packagesCount: res.packages?.length ?? 0,
            payment: res.shipment.payment as AdminShipmentRow["payment"],
            invoiceId: res.shipment.invoiceId,
            invoiceNo: res.shipment.invoiceNo,
            totalWeightKg: res.shipment.totalWeightKg,
            shippingFeeUsd: res.shipment.shippingFeeUsd,
          });
          setApproved(res.shipment.payment === "PAID");
          setLocked(res.shipment.locked);
          if (Array.isArray(res.shipment.photoKeys)) {
            setPhotos(res.shipment.photoKeys);
          }
          if (Array.isArray(res.shipment.pieces) && res.shipment.pieces.length > 0) {
            setPiecesList(
              res.shipment.pieces.map((pc, i) => ({
                id: `sp-${i + 1}`,
                weightKg: String(pc.weightKg ?? 0),
                lengthCm: String(pc.lengthCm ?? 0),
                widthCm: String(pc.widthCm ?? 0),
                heightCm: String(pc.heightCm ?? 0),
              }))
            );
          } else {
            setPiecesList([
              {
                id: "sp-1",
                weightKg: String(res.shipment.totalWeightKg ?? 4.5),
                lengthCm: "35",
                widthCm: "28",
                heightCm: "22",
              },
            ]);
          }
        }
      })
      .catch(() => {});

    apiFetch<{ logs?: Array<{ id: string; title: string; message: string; at: string }> }>(
      `/admin/shipments/${params.id}/logs`
    )
      .then((res) => {
        if (Array.isArray(res.logs) && res.logs.length > 0) {
          setLogs(
            res.logs.map((l) => ({
              id: l.id,
              text: l.message ? `${l.title}: ${l.message}` : l.title,
              at: new Date(l.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }),
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);
  const [invExpanded, setInvExpanded] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  function showToast(msg: string, variant: FloatingToastVariant = "success") {
    setToastVariant(variant);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  }

  function handleCopied(lbl: string | undefined, val: string) {
    showToast(`Copied ${lbl || "Value"}: ${val}`, "neutral");
  }

  const normStatus = (sh.status || "").toUpperCase().replace(/_/g, " ");
  const activeIdx =
    normStatus === "SHIPPED" || normStatus === "DEPARTED"
      ? 6
      : normStatus === "READY TO SHIP"
      ? 5
      : normStatus === "LABEL GENERATED"
      ? 4
      : approved || normStatus === "PAYMENT APPROVED"
      ? 3
      : normStatus === "PAYMENT APPROVAL PENDING"
      ? 2
      : normStatus === "PENDING PAYMENT" || normStatus === "PAYMENT PENDING"
      ? 1
      : 0;
  const isShipRequest = (normStatus === "SHIP REQUEST" || normStatus === "SHIP REQUESTED") && activeIdx === 0;
  const linkedPackages =
    detail?.packages && detail.packages.length > 0
      ? detail.packages.map((p) => ({
          id: p.id,
          packageNo: p.packageNo,
          rack: p.rackCode || "-",
          trackingNo: p.trackingNo,
          weightKg: p.actualWeightKg,
          volWeightKg: p.volWeightKg,
        }))
      : ADMIN_PACKAGES.slice(0, sh.packagesCount);
  const customsValueUsd =
    detail?.items && detail.items.length > 0
      ? detail.items.reduce((sum, it) => sum + (it.totalAmountUsd || 0), 0)
      : 120;
  const displayWeightKg = detail?.shipment.totalWeightKg ?? sh.totalWeightKg ?? 4.5;
  const displayInvoiceNo = detail?.shipment.invoiceNo || sh.invoiceNo || "INV/ID/2026/455";
  const displayFreightUsd = detail?.shipment.shippingFeeUsd ?? sh.shippingFeeUsd ?? 56.25;
  const currentStatus = String(detail?.shipment.status || sh.status || "").toUpperCase();
  const isShipped = currentStatus === "SHIPPED" || currentStatus === "DELIVERED";
  const isReadyToShip = currentStatus === "READY_TO_SHIP" || currentStatus === "READY TO SHIP";

  async function handleApprovePayment() {
    if (approved || actionBusy) return;
    setActionBusy(true);
    try {
      if (hasAuthToken() && sh.invoiceId) {
        await apiFetch(`/admin/invoices/${sh.invoiceId}/approve`, {
          method: "POST",
        });
      }
      setApproved(true);
      setSh((prev) => ({ ...prev, payment: "PAID" }));
      setDetail((prev) =>
        prev
          ? { ...prev, shipment: { ...prev.shipment, payment: "PAID" } }
          : prev
      );
      showToast("Payment approved.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to approve payment.", "error");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleDepartOrigin() {
    if (!approved || isShipped || actionBusy) return;
    setActionBusy(true);
    try {
      if (hasAuthToken()) {
        await apiFetch(`/admin/shipments/${sh.id}/depart`, {
          method: "POST",
        });
      }
      setSh((prev) => ({ ...prev, status: "SHIPPED" }));
      setDetail((prev) =>
        prev
          ? { ...prev, shipment: { ...prev.shipment, status: "SHIPPED" } }
          : prev
      );
      showToast("Shipment updated to Departed from Origin.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed updating shipment status.", "error");
    } finally {
      setActionBusy(false);
    }
  }

  async function handleCarrierLabel() {
    void openShippingLabelPreview();
    if (isReadyToShip || isShipped) return;
    try {
      if (hasAuthToken()) {
        await apiFetch(`/admin/shipments/${sh.id}/mark-ready`, {
          method: "POST",
        });
      }
      setSh((prev) => ({ ...prev, status: "READY TO SHIP" }));
      setDetail((prev) =>
        prev
          ? { ...prev, shipment: { ...prev.shipment, status: "READY_TO_SHIP" } }
          : prev
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed marking Ready to Ship.", "error");
    }
  }

  async function handleDiscardShipment() {
    if (approved || isShipped || actionBusy) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Discard & cancel shipment ${sh.shipmentNo}? Linked packages will return to Ready to Send.`)
    ) {
      return;
    }
    setActionBusy(true);
    try {
      if (hasAuthToken()) {
        await apiFetch(`/admin/shipments/${sh.id}/discard`, {
          method: "POST",
        });
      }
      showToast("Shipment discarded and linked packages released.", "success");
      router.push("/admin/shipments");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed discarding shipment.", "error");
    } finally {
      setActionBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="h-6 w-56 rounded bg-slate-200/80" />
          <div className="h-4 w-80 rounded bg-slate-200/70" />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="h-5 w-40 rounded bg-slate-200/80" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-12 rounded bg-slate-200/70" />
            <div className="h-12 rounded bg-slate-200/70" />
            <div className="h-12 rounded bg-slate-200/70" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <FloatingToast
        message={toastMsg}
        variant={toastVariant}
        onClose={() => setToastMsg(null)}
      />
      {/* Top Header Card (matching Shopme) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="inline-flex items-center gap-1.5 text-lg font-bold text-[var(--dark-main)]">
                <span>Shipment #:</span>
                <CopyableText
                  value={sh.shipmentNo}
                  label="Shipment No"
                  showIcon
                  onCopied={handleCopied}
                />
              </h1>
              <span className="rounded border border-purple-400 bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-purple-700">
                {normStatus}
              </span>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-600">
              <CopyableText
                value={sh.customerName}
                label="Customer"
                className="font-semibold text-[var(--dark-main)]"
                onCopied={handleCopied}
              />
              <CopyableText
                value={sh.suiteNo}
                label="Suite ID"
                display={`(${sh.suiteNo})`}
                onCopied={handleCopied}
              />
              <span>·</span>
              <CopyableText
                value={detail?.billTo.email || "customer@example.mv"}
                label="Email"
                onCopied={handleCopied}
              />
            </p>
          </div>
          <button
            type="button"
            title={locked ? "Shipment is locked" : "Unlocked"}
            onClick={() => setLocked((p) => !p)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5 text-[var(--brand-accent)]" />}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3.5">
          {isShipRequest && (
            <button
              type="button"
              onClick={() => {
                setFreightChargeUsd(String(detail?.shipment.shippingFeeUsd ?? sh.shippingFeeUsd ?? 14.5));
                setRaiseModalOpen(true);
              }}
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white cursor-pointer"
            >
              Raise Invoice
            </button>
          )}
          {!approved ? (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleApprovePayment}
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-50 cursor-pointer"
            >
              Approve Payment
            </button>
          ) : isShipped ? (
            <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-[13px] font-medium text-emerald-700">
              Departed from Origin
            </span>
          ) : isSuperAdmin ? (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleDepartOrigin}
              className="rounded-md bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-[13px] font-medium text-white disabled:opacity-50 cursor-pointer"
            >
              Update to Departed from Origin
            </button>
          ) : (
            <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-[13px] font-medium text-emerald-700">
              Payment Approved
            </span>
          )}
          <button
            type="button"
            onClick={handleCarrierLabel}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[var(--dark-main)] hover:border-slate-300 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Carrier Label
          </button>
          <button
            type="button"
            onClick={async () => {
              setTrackingAwbInput(detail?.shipment.courierAwb || "");
              setTrackingStatusInput("IN_TRANSIT");
              setTrackingLocationInput("Tangerang Warehouse, ID");
              setTrackingDescInput("");
              setTrackingModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0068A8] bg-white px-4 py-2 text-[13px] font-medium text-[#0068A8] hover:bg-[#0068A8]/5 cursor-pointer"
          >
            Add Tracking / AWB
          </button>
          {!approved && !isShipped && (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleDiscardShipment}
              className="rounded-md bg-[#D02126] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#b51b20] disabled:opacity-50 cursor-pointer"
            >
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              const items: CommercialInvoiceItem[] =
                detail?.items && detail.items.length > 0
                  ? detail.items
                  : linkedPackages.map((p) => {
                      const rawDesc = ((p as { description?: string }).description || "").trim();
                      const rawCat = ((p as { categories?: string }).categories || "").trim();
                      const itemName =
                        rawDesc && rawDesc !== p.packageNo
                          ? rawDesc
                          : rawCat || "General Goods";
                      return {
                        packageId: p.id,
                        packageNo: p.packageNo,
                        packageWeightKg: p.weightKg,
                        name: itemName,
                        detail: "-",
                        brand: "-",
                        qty: 1,
                        unit: "PCS",
                        unitPriceUsd: 50,
                        totalAmountUsd: 50,
                      };
                    });

              const rawDate = detail?.shipment.createdAt ? new Date(detail.shipment.createdAt) : new Date();
              const formattedDate = rawDate.toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "long",
                year: "2-digit",
              });

              const payload: CommercialInvoiceData = {
                date: formattedDate,
                invoiceNo: detail?.shipment.invoiceNo || sh.invoiceNo || sh.shipmentNo,
                hawbNo: detail?.shipment.courierAwb || detail?.shipment.trackingCode || sh.trackingNo,
                freightUsd: detail?.shipment.shippingFeeUsd ?? sh.shippingFeeUsd ?? 0,
                billTo: {
                  company: detail?.billTo.company || "-",
                  name: detail?.billTo.name || sh.customerName,
                  addressLine: detail?.billTo.addressLine || "-",
                  cityZip: [detail?.billTo.postalCode, detail?.billTo.city, detail?.billTo.country || sh.toCountry]
                    .filter(Boolean)
                    .join(" "),
                  phone: detail?.billTo.phone || "-",
                },
                items,
              };

              const url = await createCommercialInvoicePreviewUrl(payload);
              setPdfPreview({
                title: `Commercial Invoice Preview — ${sh.shipmentNo}`,
                subtitle: "Template Invoice Bonded (PDF) · Pastikan rincian item, berat, dan Bill To sudah sesuai",
                url,
                onDownload: () =>
                  generateCommercialInvoicePdf(payload, `Commercial_Invoice_${sh.shipmentNo}`),
              });
            }}
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-[var(--dark-main)] hover:border-slate-300 cursor-pointer"
          >
            Commercial Invoice
          </button>
        </div>
      </div>

      {/* Shipment Details Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-[var(--dark-main)]">Shipment Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-[11px] text-slate-400">Carrier / Mode</p>
            <p className="mt-0.5 text-xs font-semibold text-[var(--dark-main)]">
              {sh.courier} (air)
            </p>
            <p className="tabular-nums text-[11px] text-slate-500">{sh.trackingNo}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Weight / Volumetric weight</p>
            <p className="mt-0.5 text-xs font-semibold text-[var(--dark-main)]">
              {displayWeightKg}kg / 4.2kg
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Customs Value · Dangerous Good</p>
            <p className="mt-0.5 tabular-nums text-xs font-semibold text-[var(--dark-main)]">
              ${customsValueUsd.toFixed(2)} · No
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Packages Count</p>
            <p className="mt-0.5 text-xs font-semibold text-[var(--dark-main)]">
              {sh.packagesCount}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Manifested</p>
            <p className="mt-0.5 text-xs font-semibold text-[var(--dark-main)]">
              {sh.status === "SHIPPED" ? "Yes" : "No"}
            </p>
          </div>
          <div className="flex items-center">
            <Link
              href="/admin/my-suite"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[var(--dark-main)] hover:border-slate-300"
            >
              Add to rack →
            </Link>
          </div>
        </div>

        {/* Piece Measurements (with Update Information right above table, matching Shopme) */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h3 className="text-xs font-bold text-[var(--dark-main)]">
              {piecesList.length} Piece Measurements
            </h3>
            {isShipRequest && (
              <button
                type="button"
                onClick={() => setUpdateInfoOpen(true)}
                className="rounded-md bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                Update Information
              </button>
            )}
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Weight</th>
                <th className="px-3 py-2">Volumetric Weight (LxWxH)</th>
                <th className="px-3 py-2">Label</th>
                <th className="px-3 py-2 text-right" />
              </tr>
            </thead>
            <tbody>
              {piecesList.map((pc, idx) => {
                const volKg = (
                  ((Number(pc.lengthCm) || 0) *
                    (Number(pc.widthCm) || 0) *
                    (Number(pc.heightCm) || 0)) /
                  5000
                ).toFixed(2);
                return (
                  <tr key={pc.id} className="border-b border-slate-100">
                    <td className="px-3 py-2.5">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-semibold">{pc.weightKg} kg</td>
                    <td className="px-3 py-2.5">
                      {volKg} kg ({pc.lengthCm}cm x {pc.widthCm}cm x {pc.heightCm}cm)
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {sh.shipmentNo.slice(-4)} - {idx + 1}A
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        title="Print Piece Label"
                        onClick={() => void openShippingLabelPreview(idx + 1)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-slate-300 cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-slate-400">
            Requested by {sh.customerName} ({sh.suiteNo}) on {sh.createdAt}
          </p>
        </div>
      </div>

      {/* Linked Packages Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-[var(--dark-main)] mb-3">Packages ({linkedPackages.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="px-3 py-2">Package No.</th>
                <th className="px-3 py-2">Rack</th>
                <th className="px-3 py-2">Tracking No.</th>
                <th className="px-3 py-2">Weight / Vol</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {linkedPackages.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2.5 font-semibold text-[var(--dark-main)]">{p.packageNo}</td>
                  <td className="px-3 py-2.5 text-slate-600">{p.rack}</td>
                  <td className="px-3 py-2.5 text-slate-600">{p.trackingNo}</td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {p.weightKg} kg / {p.volWeightKg} kg
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Link
                      href={`/admin/packages/${p.id}`}
                      className="font-semibold text-[var(--brand-accent)] hover:underline"
                    >
                      View Package
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoices (Full Width) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-sm font-bold text-[var(--dark-main)]">Invoices</h2>
          {!approved ? (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleApprovePayment}
              className="rounded-md bg-[var(--brand-accent)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              Approve Payment
            </button>
          ) : (
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              PAID
            </span>
          )}
        </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#f9f9ff] text-slate-500">
              <tr>
                <th className="w-8 px-2 py-2" />
                <th className="px-3 py-2">Invoice No.</th>
                <th className="px-3 py-2">Amount</th>
                <th className="px-3 py-2">GST</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <Fragment>
                <tr>
                  <td className="px-2 py-3">
                    <button
                      type="button"
                      onClick={() => setInvExpanded((p) => !p)}
                      className="rounded p-1 hover:bg-slate-100 cursor-pointer"
                    >
                      {invExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </button>
                  </td>
                  <td className="px-3 py-3 tabular-nums font-semibold">{displayInvoiceNo}</td>
                  <td className="px-3 py-3 tabular-nums">${displayFreightUsd.toFixed(2)}</td>
                  <td className="px-3 py-3 tabular-nums">$0.00</td>
                  <td className="px-3 py-3 tabular-nums font-bold">${displayFreightUsd.toFixed(2)}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        approved
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-red-200 bg-red-50 text-red-600"
                      }`}
                    >
                      {approved ? "PAID" : "UNPAID"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        const created = detail?.shipment.createdAt
                          ? new Date(detail.shipment.createdAt)
                          : new Date();
                        const due = new Date(created.getTime() + 7 * 86400000);
                        const fmt = (d: Date) =>
                          d.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          }).replaceAll("/", "-");

                        const freightData: FreightInvoiceData = {
                          invoiceNo: displayInvoiceNo,
                          suiteNo: sh.suiteNo,
                          orderDate: fmt(created),
                          invoiceDate: fmt(created),
                          dueDate: fmt(due),
                          hawbNo: detail?.shipment.courierAwb || detail?.shipment.trackingCode || sh.trackingNo,
                          billTo: {
                            name: detail?.billTo.name || sh.customerName,
                            addressLine: detail?.billTo.addressLine || "-",
                            cityZip: [detail?.billTo.postalCode, detail?.billTo.city, detail?.billTo.country || sh.toCountry]
                              .filter(Boolean)
                              .join(" "),
                            phone: detail?.billTo.phone || "-",
                          },
                          shipmentDetails: {
                            boxesCount: Math.max(1, linkedPackages.length),
                            packagesConsolidated: Math.max(1, linkedPackages.length),
                            declaredValueUsd: customsValueUsd,
                            chargeableWeightKg: displayWeightKg,
                          },
                          items: [
                            {
                              item: "Freight Charge",
                              description: `${
                                sh.courier === "REDBOX"
                                  ? "Redbox"
                                  : sh.courier === "EMS"
                                  ? "IndoRaajje Regular"
                                  : sh.courier === "GOORITA"
                                  ? "IndoRaajje Priority"
                                  : "IndoRaajje Express"
                              } from ID to ${sh.toCountry} Chargeable Weight ${displayWeightKg} KG`,
                              amountUsd: displayFreightUsd,
                            },
                          ],
                        };

                        const url = await createFreightInvoicePreviewUrl(freightData);
                        setPdfPreview({
                          title: `Freight Invoice Preview — ${displayInvoiceNo}`,
                          subtitle: "Tagihan Ongkir Customer (PDF) · Format Billing Invoice IndoRaajje",
                          url,
                          onDownload: () => {
                            void generateFreightInvoicePdf(freightData, `Freight_Invoice_${displayInvoiceNo}`);
                          },
                        });
                      }}
                      className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold text-[var(--dark-main)] hover:border-[var(--brand-accent)] cursor-pointer"
                    >
                      Print Invoice
                    </button>
                  </td>
                </tr>
                {invExpanded && (
                  <tr className="bg-[#f9f9ff]">
                    <td colSpan={7} className="px-6 py-3 text-[11px] text-slate-600">
                      <div className="flex justify-between py-1">
                        <span>International Air Freight (4.5 kg)</span>
                        <span className="font-semibold">$50.00</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span>Consolidation &amp; Handling</span>
                        <span className="font-semibold">$2.00</span>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            </tbody>
          </table>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold uppercase text-slate-500">Shipping Address</h3>
            <div className="mt-1.5 space-y-0.5 text-xs text-slate-700">
              <p className="font-semibold text-[var(--dark-main)]">
                {detail?.billTo.addressLine || "H. Orchid Magu"}
              </p>
              <p>{detail?.billTo.city || sh.toCountry}</p>
              <p>{detail?.billTo.country || sh.toCountry}</p>
              <p className="text-slate-500">POSTAL CODE: {detail?.billTo.postalCode || "20002"}</p>
              <p className="pt-1 font-medium text-[var(--dark-main)]">
                {detail?.billTo.name || sh.customerName} ({detail?.billTo.phone || "+960 778-9012"})
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] lg:col-span-3">
          <h2 className="text-[18px] font-semibold text-slate-800">Tracking</h2>
          <div className="mt-4 space-y-0">
            {TIMELINE_STEPS.map((step, idx) => {
              const done = idx <= activeIdx;
              const isLast = idx === TIMELINE_STEPS.length - 1;
              return (
                <div key={step} className="relative flex gap-3.5 pb-5 last:pb-0">
                  {!isLast && (
                    <span
                      className={`absolute left-[10px] top-6 bottom-0 w-[1.5px] ${
                        done ? "bg-emerald-500" : "bg-slate-200"
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full ${
                      done
                        ? "bg-[#16a34a] text-white"
                        : "border-2 border-slate-300 bg-white"
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-slate-300" />
                    )}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[13px] font-semibold text-slate-900">{step}</p>
                    <p className="text-[12px] text-slate-400">
                      {done ? `${step} completed · ${sh.createdAt}` : "Pending next checkpoint"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      {/* Shipment Photos + Action Logs */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--dark-main)]">Shipment Photos</h3>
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
                  setPhotos((prev) => [...prev, file.name]);
                  return;
                }
                setUploadingPhoto(true);
                try {
                  const objectKey = await uploadPackagePhotoToPresignedUrl(file);
                  const res = await apiFetch<{ photoKeys: string[] }>(`/admin/shipments/${params.id}/photos`, {
                    method: "POST",
                    body: JSON.stringify({ objectKey }),
                  });
                  setPhotos(res.photoKeys ?? []);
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
            {photos.map((ph) => (
              <button
                key={ph}
                type="button"
                onClick={async () => {
                  if (!hasAuthToken() || !ph.includes("/")) return;
                  try {
                    const url = await getPresignedViewUrl(ph);
                    if (url) window.open(url, "_blank", "noopener,noreferrer");
                  } catch {}
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-left hover:border-[var(--brand-accent)] cursor-pointer"
              >
                <FileText className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                <span className="truncate text-slate-700">{ph.split("/").pop() || ph}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--dark-main)]">Action Logs</h3>
            <button
              type="button"
              onClick={async () => {
                if (hasAuthToken()) {
                  try {
                    await apiFetch(`/admin/shipments/${params.id}/logs`, {
                      method: "POST",
                      body: JSON.stringify({
                        title: "Verified",
                        message: "Payment & weight verified",
                      }),
                    });
                  } catch {}
                }
                setLogs((prev) => [
                  { id: `sl-${prev.length + 1}`, text: "Payment & weight verified", at: "Just now" },
                  ...prev,
                ]);
              }}
              className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              Add
            </button>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {logs.map((l) => (
              <div key={l.id} className="rounded-xl border border-slate-100 bg-[#f9f9ff] p-2.5">
                <p className="font-medium text-[var(--dark-main)]">{l.text}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">{l.at}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Shared PDF Preview Modal (Commercial Invoice & Shipping Label) */}
      {pdfPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex w-full max-w-4xl flex-col rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--dark-main)]">{pdfPreview.title}</h2>
                <p className="text-[11px] text-slate-500">{pdfPreview.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void pdfPreview.onDownload()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPdfPreview(null)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Close
                </button>
              </div>
            </div>
            <iframe
              src={pdfPreview.url}
              title={pdfPreview.title}
              className="h-[74vh] w-full rounded-xl border border-slate-200 bg-slate-100"
            />
          </div>
        </div>
      )}

      {/* Raise Invoice Drawer (Redbox-style Additional Fees) */}
      {(() => {
        const IDR_PER_USD = 15800;
        const MVR_PER_USD = 15.42;
        const freightIdr = Math.round((parseFloat(freightChargeUsd) || 0) * IDR_PER_USD);
        const boxFeeIdr = consolidationEnabled
          ? boxSize === "SMALL"
            ? 25000
            : boxSize === "MEDIUM"
            ? 36250
            : 55000
          : 0;
        const codFeeIdr = codEnabled ? Math.round(freightIdr * 0.11) : 0;
        const miscIdr = miscEnabled ? Math.max(0, parseFloat(miscAmountIdr) || 0) : 0;
        const taxIdr = taxEnabled ? Math.max(0, parseFloat(taxAmountIdr) || 0) : 0;
        const subIdr = freightIdr + boxFeeIdr + codFeeIdr + miscIdr + taxIdr;
        const disc = discountEnabled ? Math.min(100, Math.max(0, parseFloat(discountPct) || 0)) : 0;
        const totalIdr = Math.round(subIdr * (1 - disc / 100));
        const totalUsd = Number((totalIdr / IDR_PER_USD).toFixed(2));
        const totalMvr = Number((totalUsd * MVR_PER_USD).toFixed(2));

        return (
          <RightDrawer
            open={raiseModalOpen}
            onClose={() => setRaiseModalOpen(false)}
            title={`Raise Invoice — ${sh.shipmentNo}`}
            widthClass="max-w-[540px]"
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setRaiseModalOpen(false)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-[13px] font-medium text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={raisingBusy || totalUsd <= 0}
                  onClick={async () => {
                    setRaisingBusy(true);
                    if (hasAuthToken()) {
                      try {
                        const res = await apiFetch<{ invoiceNo: string }>(
                          `/admin/shipments/${sh.id}/raise-invoice`,
                          {
                            method: "POST",
                            body: JSON.stringify({
                              totalUsd,
                              packageContents,
                              shipmentDate,
                              additionalFees: {
                                codFeeIdr,
                                consolidationBox: consolidationEnabled ? boxSize : null,
                                boxFeeIdr,
                                miscIdr,
                                miscDesc,
                                taxIdr,
                                discountPct: disc,
                              },
                            }),
                          }
                        );
                        setSh((prev) => ({
                          ...prev,
                          status: "PENDING_PAYMENT" as AdminShipmentRow["status"],
                          invoiceNo: res.invoiceNo,
                          shippingFeeUsd: totalUsd,
                          payment: "UNPAID",
                        }));
                        setApproved(false);
                        setRaiseModalOpen(false);
                        showToast(`Invoice ${res.invoiceNo} raised ($${totalUsd.toFixed(2)})`);
                      } catch {
                        showToast("Failed to raise invoice.", "error");
                      }
                    } else {
                      setSh((prev) => ({
                        ...prev,
                        status: "PENDING_PAYMENT" as AdminShipmentRow["status"],
                        shippingFeeUsd: totalUsd,
                        payment: "UNPAID",
                      }));
                      setRaiseModalOpen(false);
                    }
                    setRaisingBusy(false);
                  }}
                  className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-50 cursor-pointer"
                >
                  {raisingBusy ? "Raising..." : "Raise Invoice"}
                </button>
              </>
            }
          >
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-600">Freight Charge (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={freightChargeUsd}
                  onChange={(e) => setFreightChargeUsd(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
                <p className="mt-1 font-semibold text-slate-700">
                  IDR {freightIdr.toLocaleString("id-ID")}
                </p>
              </div>

              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <p className="font-semibold text-slate-700">Additional Fee(s)</p>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={codEnabled}
                    onChange={(e) => setCodEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[#0f172a]"
                  />
                  <span>Cash on Delivery Fee (11%) — IDR {codFeeIdr.toLocaleString("id-ID")}</span>
                </label>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consolidationEnabled}
                      onChange={(e) => setConsolidationEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#0f172a]"
                    />
                    <span>Consolidation Charges</span>
                  </label>
                  {consolidationEnabled && (
                    <select
                      value={boxSize}
                      onChange={(e) => setBoxSize(e.target.value as "SMALL" | "MEDIUM" | "LARGE")}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                    >
                      <option value="SMALL">Small box - IDR 25.000</option>
                      <option value="MEDIUM">Medium box - IDR 36.250</option>
                      <option value="LARGE">Large box - IDR 55.000</option>
                    </select>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={miscEnabled}
                      onChange={(e) => setMiscEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#0f172a]"
                    />
                    <span>Miscellaneous Charges and Description</span>
                  </label>
                  {miscEnabled && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min="0"
                        placeholder="Amount (IDR)"
                        value={miscAmountIdr}
                        onChange={(e) => setMiscAmountIdr(e.target.value)}
                        className="rounded-md border border-slate-300 px-3 py-1.5"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={miscDesc}
                        onChange={(e) => setMiscDesc(e.target.value)}
                        className="rounded-md border border-slate-300 px-3 py-1.5"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={taxEnabled}
                      onChange={(e) => setTaxEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#0f172a]"
                    />
                    <span>Tax Charges</span>
                  </label>
                  {taxEnabled && (
                    <input
                      type="number"
                      min="0"
                      placeholder="Tax Amount (IDR)"
                      value={taxAmountIdr}
                      onChange={(e) => setTaxAmountIdr(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-3 py-1.5"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={discountEnabled}
                      onChange={(e) => setDiscountEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#0f172a]"
                    />
                    <span>Discount (%)</span>
                  </label>
                  {discountEnabled && (
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Discount %"
                      value={discountPct}
                      onChange={(e) => setDiscountPct(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-3 py-1.5"
                    />
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 space-y-1 tabular-nums">
                <p className="font-semibold text-slate-600">Total Price</p>
                <p className="text-base font-bold text-slate-900">USD {totalUsd.toFixed(2)}</p>
                <p className="text-xs font-semibold text-slate-700">
                  IDR {totalIdr.toLocaleString("id-ID")}
                </p>
                <p className="text-xs font-semibold text-slate-700">MVR {totalMvr.toFixed(2)}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-medium text-slate-600">Package Contents</label>
                  <input
                    type="text"
                    placeholder="Package contents"
                    value={packageContents}
                    onChange={(e) => setPackageContents(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600">Shipment Date</label>
                  <input
                    type="date"
                    value={shipmentDate}
                    onChange={(e) => setShipmentDate(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              {raiseToast && (
                <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {raiseToast}
                </p>
              )}
            </div>
          </RightDrawer>
        );
      })()}

      {/* Update Information Drawer (matching Shopme Boxes/Pieces Actual Weight & LxWxH) */}
      <RightDrawer
        open={updateInfoOpen}
        onClose={() => setUpdateInfoOpen(false)}
        title="Update Information"
        widthClass="max-w-[600px]"
        footer={
          <button
            type="button"
            disabled={updatingPieces}
            onClick={async () => {
              setUpdatingPieces(true);
              const payloadPieces = piecesList.map((pc) => ({
                weightKg: Number(pc.weightKg) || 0,
                lengthCm: Number(pc.lengthCm) || 0,
                widthCm: Number(pc.widthCm) || 0,
                heightCm: Number(pc.heightCm) || 0,
              }));
              const totalW = Number(
                payloadPieces.reduce((sum, p) => sum + p.weightKg, 0).toFixed(2)
              );
              if (hasAuthToken()) {
                try {
                  await apiFetch(`/admin/shipments/${sh.id}/update`, {
                    method: "POST",
                    body: JSON.stringify({ pieces: payloadPieces }),
                  });
                } catch {
                  showToast("Failed to update shipment measurements.", "error");
                  setUpdatingPieces(false);
                  return;
                }
              }
              setSh((prev) => ({ ...prev, totalWeightKg: totalW }));
              setUpdateInfoOpen(false);
              setUpdatingPieces(false);
              showToast("Shipment measurements updated.");
            }}
            className="rounded-md bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {updatingPieces ? "Updating..." : "Update"}
          </button>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-[11px] text-amber-800">
            <strong>Note:</strong> After invoiced, shipment total weight or volumetric weight will
            not update by updating pieces / no of box information
          </div>

          <div className="rounded-lg border border-slate-200 p-4 space-y-3">
            <p className="font-semibold text-[var(--dark-main)]">
              Boxes(s) Actual Weight and Volumetric / CBM
            </p>
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 text-[11px] font-medium text-slate-500">
              <span>Actual Weight</span>
              <span>Volumetric / CBM</span>
            </div>

            <div className="space-y-3">
              {piecesList.map((pc, idx) => {
                const cbm = (
                  ((Number(pc.lengthCm) || 0) *
                    (Number(pc.widthCm) || 0) *
                    (Number(pc.heightCm) || 0)) /
                  1000000
                ).toFixed(4);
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
                          setPiecesList((prev) =>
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
                          setPiecesList((prev) =>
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
                          setPiecesList((prev) =>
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
                          setPiecesList((prev) =>
                            prev.map((x) => (x.id === pc.id ? { ...x, heightCm: e.target.value } : x))
                          )
                        }
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] text-slate-500">CBM</label>
                      <p className="py-1.5 text-xs font-semibold tabular-nums text-[var(--dark-main)]">
                        {cbm} ㎥
                      </p>
                    </div>
                    <div className="col-span-1 flex justify-end pb-1">
                      {piecesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPiecesList((prev) => prev.filter((x) => x.id !== pc.id))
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
                  setPiecesList((prev) => [
                    ...prev,
                    { id: `sp-${Date.now()}`, weightKg: "1", lengthCm: "20", widthCm: "20", heightCm: "10" },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-accent)] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Piece
              </button>
              <Info className="h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>
        </div>
      </RightDrawer>

      {/* RightDrawer: Add Tracking / Courier AWB */}
      <RightDrawer
        open={trackingModalOpen}
        onClose={() => setTrackingModalOpen(false)}
        title={`Add Tracking / AWB — ${sh.shipmentNo}`}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTrackingModalOpen(false)}
              className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={trackingSaving || !trackingLocationInput.trim() || !trackingDescInput.trim()}
              onClick={async () => {
                setTrackingSaving(true);
                try {
                  if (hasAuthToken()) {
                    await apiFetch(`/admin/shipments/${sh.id}/events`, {
                      method: "POST",
                      body: JSON.stringify({
                        courierAwb: trackingAwbInput.trim(),
                        status: trackingStatusInput,
                        location: trackingLocationInput.trim(),
                        description: trackingDescInput.trim(),
                      }),
                    });
                  }
                  const trimmedAwb = trackingAwbInput.trim();
                  if (trimmedAwb) {
                    setSh((prev) => ({
                      ...prev,
                      trackingNo: trimmedAwb,
                      status: trackingStatusInput === "DELIVERED" ? "SHIPPED" : "SHIPPED",
                    }));
                  }
                  setLogs((prev) => [
                    {
                      id: `sl-${Date.now()}`,
                      text: `${trackingStatusInput}: ${trackingDescInput.trim()} (${trackingLocationInput.trim()})`,
                      at: "Just now",
                    },
                    ...prev,
                  ]);
                  setTrackingModalOpen(false);
                  showToast("Tracking event & AWB saved.", "success");
                } catch (err) {
                  showToast(
                    err instanceof Error ? err.message : "Failed saving tracking event.",
                    "error"
                  );
                } finally {
                  setTrackingSaving(false);
                }
              }}
              className="rounded-md bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {trackingSaving ? "Saving..." : "Save Event"}
            </button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-600">
              Carrier AWB (optional — requires PAID invoice)
            </label>
            <input
              type="text"
              value={trackingAwbInput}
              onChange={(e) => setTrackingAwbInput(e.target.value)}
              placeholder="e.g. DHL-774129881"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-600">Checkpoint Status *</label>
            <select
              value={trackingStatusInput}
              onChange={(e) =>
                setTrackingStatusInput(e.target.value as typeof trackingStatusInput)
              }
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
            >
              <option value="WAREHOUSE_RECEIVED">WAREHOUSE_RECEIVED</option>
              <option value="IN_TRANSIT">IN_TRANSIT</option>
              <option value="CUSTOMS_CLEARANCE">CUSTOMS_CLEARANCE</option>
              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="EXCEPTION_HOLD">EXCEPTION_HOLD</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-600">Location *</label>
            <input
              type="text"
              value={trackingLocationInput}
              onChange={(e) => setTrackingLocationInput(e.target.value)}
              placeholder="e.g. Tangerang Warehouse, ID"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-600">Description *</label>
            <textarea
              rows={3}
              value={trackingDescInput}
              onChange={(e) => setTrackingDescInput(e.target.value)}
              placeholder="e.g. Handed over to DHL carrier / Arrived at destination hub"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>
        </div>
      </RightDrawer>
    </div>
  );
}
