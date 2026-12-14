"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { INITIAL_SELF_ALERTS } from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken, uploadPdfToPresignedUrl } from "@/lib/api-client";
import { useDemoMode } from "@/lib/use-demo-mode";
import { InvoiceVerifyStatus, SelfShoppingAlert } from "@/types/dashboard";
import { DashboardEmptyState, DashboardErrorState, ListSkeleton } from "@/components/dashboard/DashboardStates";
import { FileCheck2 } from "lucide-react";

const ALLOWED_EXTENSIONS = [".pdf"];

type SelfShoppingApiItem = {
  id: string;
  localTrackingNo: string;
  vendorName: string;
  description: string;
  declaredValueUsd: number;
  invoiceFileKey?: string;
  invoiceUrl?: string;
  invoiceVerifyStatus?: InvoiceVerifyStatus;
  verifyStatus?: InvoiceVerifyStatus;
  rejectReason?: string;
  createdAt: string;
};

const VERIFY_BADGE: Record<InvoiceVerifyStatus, { text: string; cls: string }> = {
  PENDING_REVIEW: { text: "Pending Admin Verification", cls: "bg-amber-50 text-amber-800" },
  APPROVED: { text: "Invoice Approved", cls: "bg-emerald-50 text-emerald-700" },
  REJECTED: { text: "Rejected - Re-upload Required", cls: "bg-red-50 text-red-700" },
};

export default function SelfShoppingPage() {
  const isDemo = useDemoMode();
  const [alerts, setAlerts] = useState<SelfShoppingAlert[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [localTrackingNo, setLocalTrackingNo] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [description, setDescription] = useState("");
  const [declaredValueUsd, setDeclaredValueUsd] = useState("");
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [invoiceFileName, setInvoiceFileName] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ alerts?: SelfShoppingApiItem[]; items?: SelfShoppingApiItem[] }>(
      "/customer/self-shopping"
    )
      .then((res) => {
        const list = res.alerts ?? res.items ?? [];
        setAlerts(
          list.map((item) => ({
            id: item.id,
            localTrackingNo: item.localTrackingNo,
            vendorName: item.vendorName,
            description: item.description,
            declaredValueUsd: item.declaredValueUsd,
            invoiceFileName:
              item.invoiceFileKey?.split("/").pop() || item.invoiceUrl?.split("/").pop() || "-",
            verifyStatus: item.invoiceVerifyStatus ?? item.verifyStatus ?? "PENDING_REVIEW",
            rejectReason: item.rejectReason,
            createdAt: item.createdAt?.slice(0, 10) || "",
          }))
        );
      })
      .catch(() => setFailed(true));
  }, [reloadKey]);

  function retry() {
    setFailed(false);
    setAlerts(null);
    setReloadKey((key) => key + 1);
  }

  const alertList = isDemo ? INITIAL_SELF_ALERTS : alerts;

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setInvoiceFile(null);
      setInvoiceFileName("");
      return;
    }
    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    const validMime = !file.type || file.type === "application/pdf";
    if (!validExt || !validMime) {
      setFileError("Hanya file PDF (.pdf) yang diperbolehkan.");
      setInvoiceFile(null);
      setInvoiceFileName("");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError("Maximum file size is 5 MB.");
      setInvoiceFile(null);
      setInvoiceFileName("");
      return;
    }
    setInvoiceFile(file);
    setInvoiceFileName(file.name);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!invoiceFileName || !invoiceFile) {
      setFileError("Please attach a PDF purchase invoice before submitting.");
      return;
    }

    if (hasAuthToken()) {
      setSubmitting(true);
      setFileError(null);
      try {
        const objectKey = await uploadPdfToPresignedUrl("INVOICE", invoiceFile);
        const res = await apiFetch<{ id: string; packageNo: string; status: string }>(
          "/customer/self-shopping",
          {
            method: "POST",
            body: JSON.stringify({
              localTrackingNo: localTrackingNo.trim(),
              vendorName: vendorName.trim(),
              description: description.trim(),
              declaredValueUsd: Math.max(1, Number(declaredValueUsd) || 0),
              invoiceFileKey: objectKey,
            }),
          }
        );
        if (res.id) {
          setAlerts((prev) => [
            {
              id: res.id,
              localTrackingNo: localTrackingNo.trim(),
              vendorName: vendorName.trim(),
              description: description.trim(),
              declaredValueUsd: Math.max(1, Number(declaredValueUsd) || 0),
              invoiceFileName,
              verifyStatus: "PENDING_REVIEW",
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...(prev ?? []),
          ]);
        }
        setLocalTrackingNo("");
        setVendorName("");
        setDescription("");
        setDeclaredValueUsd("");
        setInvoiceFile(null);
        setInvoiceFileName("");
      } catch (err) {
        setFileError(err instanceof Error ? err.message : "Gagal mengunggah invoice PDF.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const next: SelfShoppingAlert = {
      id: `sa-${Date.now()}`,
      localTrackingNo: localTrackingNo.trim(),
      vendorName: vendorName.trim(),
      description: description.trim(),
      declaredValueUsd: Math.max(1, Number(declaredValueUsd) || 0),
      invoiceFileName,
      verifyStatus: "PENDING_REVIEW",
      createdAt: "2026-11-26",
    };
    setAlerts((prev) => [next, ...(prev ?? [])]);
    setLocalTrackingNo("");
    setVendorName("");
    setDescription("");
    setDeclaredValueUsd("");
    setInvoiceFile(null);
    setInvoiceFileName("");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-[var(--dark-main)]">
          Self-Shopping (Pre-Alert &amp; Upload Invoice)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Already ordered from an Indonesian store to your warehouse suite? Register the local
          tracking number and{" "}
          <strong className="font-semibold text-[var(--dark-main)]">upload your purchase invoice</strong>{" "}
          before international dispatch.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sa-trk" className="block text-xs font-medium text-slate-700">
              Local Courier Tracking No. (to Warehouse)
            </label>
            <input
              id="sa-trk"
              type="text"
              required
              value={localTrackingNo}
              onChange={(e) => setLocalTrackingNo(e.target.value)}
              placeholder="e.g. JP8821049120"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sa-vendor" className="block text-xs font-medium text-slate-700">
              Store / Marketplace
            </label>
            <input
              id="sa-vendor"
              type="text"
              required
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              placeholder="e.g. Shopee - Erigo Official"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sa-desc" className="block text-xs font-medium text-slate-700">
              Package Description
            </label>
            <input
              id="sa-desc"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Jacket & T-Shirts (3 pcs)"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="sa-val" className="block text-xs font-medium text-slate-700">
              Declared Value (USD) for Customs
            </label>
            <input
              id="sa-val"
              type="number"
              min="1"
              step="0.5"
              required
              value={declaredValueUsd}
              onChange={(e) => setDeclaredValueUsd(e.target.value)}
              placeholder="48.00"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[var(--dark-main)] focus:border-[var(--brand-accent)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="sa-inv" className="block text-xs font-medium text-slate-700">
              Purchase Invoice File (Required · PDF only, max 5MB)
            </label>
            <input
              id="sa-inv"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              disabled={submitting}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-[var(--dark-main)] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            {invoiceFileName && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-accent)]">
                <FileCheck2 className="h-3.5 w-3.5" />
                Ready to upload: {invoiceFileName}
              </p>
            )}
            {fileError && <p className="mt-1.5 text-xs font-medium text-red-600">{fileError}</p>}
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-[var(--brand-accent)] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Save Pre-Alert &amp; Invoice
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-[var(--dark-main)]">Pre-Alert &amp; Invoice History</h2>
        <div className="mt-4 space-y-3">
          {failed ? (
            <DashboardErrorState
              title="Pre-alerts could not be loaded"
              onRetry={retry}
            />
          ) : alertList === null ? (
            <ListSkeleton rows={2} />
          ) : alertList.length === 0 ? (
            <DashboardEmptyState
              icon={FileCheck2}
              title="No pre-alerts yet"
              description="Register a local tracking number and upload the purchase invoice above so our team can verify and receive your parcel."
            />
          ) : (
            alertList.map((item) => {
            const badge = VERIFY_BADGE[item.verifyStatus] ?? {
              text: item.verifyStatus,
              cls: "bg-slate-100 text-slate-700",
            };
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums text-xs font-semibold text-[var(--dark-main)]">
                      {item.localTrackingNo}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>
                      {badge.text}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {item.vendorName} · {item.description}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Invoice: <span className="tabular-nums">{item.invoiceFileName}</span> · Value: $
                    {item.declaredValueUsd.toFixed(2)} USD
                  </p>
                </div>
              </div>
            );
            })
          )}
        </div>
      </div>
    </div>
  );
}
