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
  const [activeTab, setActiveTab] = useState<"HISTORY" | "IN_PROGRESS">("HISTORY");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("tab=in-progress")) {
      setActiveTab("IN_PROGRESS");
    }
  }, []);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<{ shipments?: CustomerShipment[]; items?: CustomerShipment[] }>("/customer/shipments")
      .then((res) => {
        const list = res.shipments ?? res.items ?? [];
        const mapped = list.map((item) => ({
          ...item,
          destination:
            DESTINATION_RATES.find((d) => d.countryCode === item.destination)?.countryName ??
            item.destination,
          createdAt: item.createdAt?.slice(0, 10) || "",
        }));
        setShipments(mapped);
        const hasHistory = mapped.some((item) => {
          const s = (item.status || "").toUpperCase();
          return s === "SHIPPED" || s === "DEPARTED" || s === "DEPARTED_FROM_ORIGIN" || s === "DELIVERED";
        });
        if (!hasHistory && mapped.length > 0) {
          setActiveTab("IN_PROGRESS");
        }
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

  const rawList = isDemo ? INITIAL_SHIPMENTS : shipments;
  const isDispatchedStatus = (status: string) => {
    const s = (status || "").toUpperCase();
    return s === "SHIPPED" || s === "DEPARTED" || s === "DEPARTED_FROM_ORIGIN" || s === "DELIVERED";
  };
  const historyList = rawList ? rawList.filter((sh) => isDispatchedStatus(sh.status)) : null;
  const inProgressList = rawList ? rawList.filter((sh) => !isDispatchedStatus(sh.status)) : null;
  const visibleList = activeTab === "HISTORY" ? historyList : inProgressList;

  const statusBadgeClass = (status: string) => {
    const s = (status || "").toUpperCase();
    if (isDispatchedStatus(s)) return "bg-emerald-50 text-emerald-700";
    if (s === "READY_TO_SHIP") return "bg-[#0068A8]/10 text-[#0068A8]";
    if (s === "IN_REVIEW" || s === "PAYMENT_APPROVAL_PENDING") return "bg-amber-50 text-amber-700";
    return "bg-red-50 text-[#E01A35]";
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("IN_PROGRESS")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "IN_PROGRESS"
              ? "bg-[#f0f0f0] text-[#070a0f]"
              : "text-slate-600 hover:text-[#070a0f]"
          }`}
        >
          In Progress ({inProgressList?.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("HISTORY")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "HISTORY"
              ? "bg-[#f0f0f0] text-[#070a0f]"
              : "text-slate-600 hover:text-[#070a0f]"
          }`}
        >
          Shipment History ({historyList?.length ?? 0})
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold text-[var(--dark-main)]">
            {activeTab === "HISTORY" ? "Shipment History" : "Shipments In Progress"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor outgoing shipments and share public tracking links with your recipients.
          </p>
        </div>

      <div className="mt-5 space-y-3">
        {failed ? (
          <DashboardErrorState
            title="Shipments could not be loaded"
            onRetry={retry}
          />
        ) : visibleList === null ? (
          <ListSkeleton rows={2} />
        ) : visibleList.length === 0 ? (
          <DashboardEmptyState
            icon={PlaneTakeoff}
            title={activeTab === "HISTORY" ? "No dispatched shipments yet" : "No shipments in progress"}
            description={
              activeTab === "HISTORY"
                ? "Shipments will appear here once they depart from our Indonesia warehouse."
                : "Once you check out packages from Warehouse & Ship, they will appear here until dispatched."
            }
          />
        ) : (
          visibleList.map((sh) => (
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
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(sh.status)}`}>
                  {sh.status.replace(/_/g, " ")}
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
    </div>
  );
}
