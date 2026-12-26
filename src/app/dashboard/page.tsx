"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WarehouseAddressCard } from "@/components/WarehouseAddressCard";
import { ShoppingTutorialSection } from "@/components/dashboard/ShoppingTutorialSection";
import { DashboardErrorState } from "@/components/dashboard/DashboardStates";
import {
  INITIAL_ASSISTED_REQUESTS,
  INITIAL_INVOICES,
  INITIAL_SHIPMENTS,
  INITIAL_WAREHOUSE_PACKAGES,
} from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { useDemoMode } from "@/lib/use-demo-mode";
import { ArrowRight, Boxes, PlaneTakeoff, ReceiptText, ShoppingBag } from "lucide-react";

type Counts = {
  readyPackages: number;
  pendingQuotes: number;
  unpaidInvoices: number;
  activeShipments: number;
};

const DEMO_COUNTS: Counts = {
  readyPackages: INITIAL_WAREHOUSE_PACKAGES.filter((p) => p.status === "READY_TO_SHIP").length,
  pendingQuotes: INITIAL_ASSISTED_REQUESTS.filter((r) => r.status === "QUOTED").length,
  unpaidInvoices: INITIAL_INVOICES.filter((i) => i.status === "UNPAID").length,
  activeShipments: INITIAL_SHIPMENTS.filter((s) => s.status !== "DELIVERED").length,
};

export default function DashboardOverviewPage() {
  const isDemo = useDemoMode();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!hasAuthToken()) return;
    Promise.allSettled([
      apiFetch<{ packages?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/packages"),
      apiFetch<{ requests?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/assisted-shopping"),
      apiFetch<{ invoices?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/invoices"),
      apiFetch<{ shipments?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/shipments"),
    ]).then((results) => {
      if (results.every((r) => r.status === "rejected")) {
        setFailed(true);
        return;
      }
      const [pkgRes, asRes, invRes, shpRes] = results;
      const pkgs = pkgRes.status === "fulfilled" ? (pkgRes.value.packages ?? pkgRes.value.items ?? []) : [];
      const reqs = asRes.status === "fulfilled" ? (asRes.value.requests ?? asRes.value.items ?? []) : [];
      const invs = invRes.status === "fulfilled" ? (invRes.value.invoices ?? invRes.value.items ?? []) : [];
      const shps = shpRes.status === "fulfilled" ? (shpRes.value.shipments ?? shpRes.value.items ?? []) : [];

      setCounts({
        readyPackages: pkgs.filter((p) => p.status === "READY_TO_SEND").length,
        pendingQuotes: reqs.filter((r) => r.status === "QUOTED").length,
        unpaidInvoices: invs.filter((i) => i.status === "UNPAID").length,
        activeShipments: shps.filter((s) => s.status !== "SHIPPED" && s.status !== "DELIVERED").length,
      });
    });
  }, [reloadKey]);

  function retry() {
    setFailed(false);
    setCounts(null);
    setReloadKey((key) => key + 1);
  }

  const shown = isDemo ? DEMO_COUNTS : counts;
  const stats = [
    {
      label: "Packages Ready",
      value: shown?.readyPackages ?? null,
      href: "/dashboard/warehouse",
      icon: Boxes,
      iconBadgeClass: "bg-[#f0f0f0] text-[#0068A8]",
      arrowClass: "text-[#0068A8]",
      urgent: false,
    },
    {
      label: "Pending Quotes",
      value: shown?.pendingQuotes ?? null,
      href: "/dashboard/assisted-shopping",
      icon: ShoppingBag,
      iconBadgeClass: "bg-[#f0f0f0] text-amber-600",
      arrowClass: "text-amber-600",
      urgent: true,
    },
    {
      label: "Unpaid Invoices",
      value: shown?.unpaidInvoices ?? null,
      href: "/dashboard/invoices",
      icon: ReceiptText,
      iconBadgeClass: "bg-[#f0f0f0] text-[#E01A35]",
      arrowClass: "text-[#E01A35]",
      urgent: true,
    },
    {
      label: "Active Shipments",
      value: shown?.activeShipments ?? null,
      href: "/dashboard/shipments",
      icon: PlaneTakeoff,
      iconBadgeClass: "bg-[#f0f0f0] text-emerald-600",
      arrowClass: "text-emerald-600",
      urgent: false,
    },
  ];

  return (
    <div className="space-y-6">
      {failed ? (
        <DashboardErrorState
          title="Dashboard numbers could not be loaded"
          onRetry={retry}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            const hasUrgent = item.urgent && (item.value ?? 0) > 0;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.iconBadgeClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span
                    className={`tabular-nums text-2xl font-bold ${
                      hasUrgent ? "text-[#E01A35]" : "text-[var(--dark-main)]"
                    }`}
                  >
                    {item.value === null ? (
                      <span
                        aria-hidden="true"
                        className="inline-block h-6 w-8 animate-pulse rounded bg-slate-100 motion-reduce:animate-none"
                      />
                    ) : (
                      item.value
                    )}
                  </span>
                  <ArrowRight className={`h-4 w-4 ${item.arrowClass}`} />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <WarehouseAddressCard />

      <ShoppingTutorialSection />
    </div>
  );
}
