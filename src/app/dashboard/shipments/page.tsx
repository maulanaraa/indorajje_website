"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { INITIAL_SHIPMENTS } from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { formatDate } from "@/lib/format-date";
import { useDemoMode } from "@/lib/use-demo-mode";
import { DESTINATION_RATES } from "@/data/mock-rates";
import { SERVICE_TIER_LABELS } from "@/types/logistics";
import { CustomerShipment } from "@/types/dashboard";
import { DashboardEmptyState, DashboardErrorState, ListSkeleton } from "@/components/dashboard/DashboardStates";
import { Check, Copy, ExternalLink, PlaneTakeoff } from "lucide-react";

export default function CustomerShipmentsPage() {
  const isDemo = useDemoMode();
  const [shipments, setShipments] = useState<CustomerShipment[] | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ shipments?: CustomerShipment[]; items?: CustomerShipment[] }>("/customer/shipments")
      .then((res) => {
        const list = res.shipments ?? res.items ?? [];
        setShipments(
          list
            .filter((item) => {
              const s = (item.status || "").toUpperCase();
              return s === "SHIPPED" || s === "DEPARTED" || s === "DEPARTED_FROM_ORIGIN" || s === "DELIVERED";
            })
            .map((item) => ({
            ...item,
            destination:
              DESTINATION_RATES.find((d) => d.countryCode === item.destination)?.countryName ??
              item.destination,
            createdAt: item.createdAt?.slice(0, 10) || "",
          }))
        );
      })
      .catch(() => setFailed(true));
  }, [reloadKey]);

  function retry() {
    setFailed(false);
    setShipments(null);
    setReloadKey((key) => key + 1);
  }

  async function copyTrackingUrl(id: string, trackingCode: string) {
    try {
      const url = `${window.location.origin}/track/${trackingCode}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore if clipboard permission is unavailable.
    }
  }

  const shipmentList = isDemo ? INITIAL_SHIPMENTS : shipments;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold text-[var(--dark-main)]">Shipment History</h1>
      <p className="mt-1 text-sm text-slate-600">
        Monitor outgoing shipments and share public tracking links with your recipients.
      </p>

      <div className="mt-5 space-y-3">
        {failed ? (
          <DashboardErrorState
            title="Shipments could not be loaded"
            onRetry={retry}
          />
        ) : shipmentList === null ? (
          <ListSkeleton rows={2} />
        ) : shipmentList.length === 0 ? (
          <DashboardEmptyState
            icon={PlaneTakeoff}
            title="No shipments yet"
            description="Once you check out packages from the warehouse, each shipment and its public tracking link will appear here."
          />
        ) : (
          shipmentList.map((sh) => (
          <div
            key={sh.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="tabular-nums text-xs font-semibold text-slate-500">
                  {sh.shipmentNo}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[var(--dark-main)]">
                  {SERVICE_TIER_LABELS[sh.courier]} · {sh.trackingCode}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {sh.status}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-[var(--dark-main)]">
                Destination: {sh.destination} ({sh.packageCount} package(s) · {sh.totalWeightKg} kg)
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Created: {formatDate(sh.createdAt)} · Shipping Fee: ${sh.shippingFeeUsd.toFixed(2)} USD
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyTrackingUrl(sh.id, sh.trackingCode)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-[var(--brand-accent)] cursor-pointer"
              >
                {copiedId === sh.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </button>
              <Link
                href={`/track/${sh.trackingCode}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white"
              >
                Track ({sh.trackingCode})
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}
