"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WarehouseAddressCard } from "@/components/WarehouseAddressCard";
import {
  INITIAL_ASSISTED_REQUESTS,
  INITIAL_INVOICES,
  INITIAL_SHIPMENTS,
  INITIAL_WAREHOUSE_PACKAGES,
} from "@/data/mock-dashboard";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import { ArrowRight } from "lucide-react";

export default function DashboardOverviewPage() {
  const [counts, setCounts] = useState({
    readyPackages: INITIAL_WAREHOUSE_PACKAGES.filter((p) => p.status === "READY_TO_SHIP").length,
    pendingQuotes: INITIAL_ASSISTED_REQUESTS.filter((r) => r.status === "QUOTED").length,
    unpaidInvoices: INITIAL_INVOICES.filter((i) => i.status === "UNPAID").length,
    activeShipments: INITIAL_SHIPMENTS.filter((s) => s.status !== "DELIVERED").length,
  });

  useEffect(() => {
    if (!hasAuthToken()) return;
    Promise.allSettled([
      apiFetch<{ packages?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/packages"),
      apiFetch<{ requests?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/assisted-shopping"),
      apiFetch<{ invoices?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/invoices"),
      apiFetch<{ shipments?: Array<{ status: string }>; items?: Array<{ status: string }> }>("/customer/shipments"),
    ]).then(([pkgRes, asRes, invRes, shpRes]) => {
      const pkgs = pkgRes.status === "fulfilled" ? (pkgRes.value.packages ?? pkgRes.value.items ?? []) : null;
      const reqs = asRes.status === "fulfilled" ? (asRes.value.requests ?? asRes.value.items ?? []) : null;
      const invs = invRes.status === "fulfilled" ? (invRes.value.invoices ?? invRes.value.items ?? []) : null;
      const shps = shpRes.status === "fulfilled" ? (shpRes.value.shipments ?? shpRes.value.items ?? []) : null;

      setCounts((prev) => ({
        readyPackages: pkgs ? pkgs.filter((p) => p.status === "READY_TO_SHIP").length : prev.readyPackages,
        pendingQuotes: reqs ? reqs.filter((r) => r.status === "QUOTED").length : prev.pendingQuotes,
        unpaidInvoices: invs ? invs.filter((i) => i.status === "UNPAID").length : prev.unpaidInvoices,
        activeShipments: shps ? shps.filter((s) => s.status !== "DELIVERED").length : prev.activeShipments,
      }));
    });
  }, []);

  const stats = [
    { label: "Packages Ready", value: counts.readyPackages, href: "/dashboard/warehouse" },
    { label: "Pending Quotes", value: counts.pendingQuotes, href: "/dashboard/assisted-shopping" },
    { label: "Unpaid Invoices", value: counts.unpaidInvoices, href: "/dashboard/invoices" },
    { label: "Active Shipments", value: counts.activeShipments, href: "/dashboard/shipments" },
  ];

  return (
    <div className="space-y-6">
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
                {item.value}
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--brand-accent)]" />
            </div>
          </Link>
        ))}
      </div>

      <WarehouseAddressCard />
    </div>
  );
}
