"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WarehouseAddressCard } from "@/components/WarehouseAddressCard";
import { DashboardErrorState } from "@/components/dashboard/DashboardStates";
import {
  INITIAL_ASSISTED_REQUESTS,
  INITIAL_INVOICES,
  INITIAL_SHIPMENTS,
  INITIAL_WAREHOUSE_PACKAGES,
} from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { useDemoMode } from "@/lib/use-demo-mode";
import { ArrowRight } from "lucide-react";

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
    { label: "Packages Ready", value: shown?.readyPackages ?? null, href: "/dashboard/warehouse" },
    { label: "Pending Quotes", value: shown?.pendingQuotes ?? null, href: "/dashboard/assisted-shopping" },
    { label: "Unpaid Invoices", value: shown?.unpaidInvoices ?? null, href: "/dashboard/invoices" },
    { label: "Active Shipments", value: shown?.activeShipments ?? null, href: "/dashboard/shipments" },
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
          {stats.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-[var(--brand-accent)]"
          >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="tabular-nums text-2xl font-bold text-[var(--dark-main)]">
                {item.value === null ? (
                  <span
                    aria-hidden="true"
                    className="inline-block h-6 w-8 animate-pulse rounded bg-slate-100 motion-reduce:animate-none"
                  />
                ) : (
                  item.value
                )}
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--brand-accent)]" />
            </div>
          </Link>
          ))}
        </div>
      )}

      <WarehouseAddressCard />
    </div>
  );
}
