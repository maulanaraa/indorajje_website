"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminAreaChart } from "@/components/AdminAreaChart";
import { apiFetch, hasAuthToken } from "@/lib/api-client";
import {
  AlertCircle,
  ArrowRight,
  CreditCard,
  FileCheck2,
  Hourglass,
  Inbox,
  PackageCheck,
  Ship,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const METRIC_CARDS = [
  {
    label: "Customers",
    group: "Total",
    value: 428,
    colorHex: "var(--brand-accent)",
    softBg: "bg-[var(--brand-accent)]/10",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Draft",
    group: "Packages",
    value: 6,
    colorHex: "#D97706",
    softBg: "bg-amber-50",
    href: "/admin/packages",
    icon: Hourglass,
  },
  {
    label: "Action Required",
    group: "Packages",
    value: 3,
    colorHex: "#EF4444",
    softBg: "bg-red-50",
    href: "/admin/packages",
    icon: AlertCircle,
  },
  {
    label: "Ship Request",
    group: "Shipment",
    value: 9,
    colorHex: "#D97706",
    softBg: "bg-amber-50",
    href: "/admin/shipments",
    icon: Inbox,
  },
  {
    label: "Payment Pending",
    group: "Shipment",
    value: 4,
    colorHex: "#EF4444",
    softBg: "bg-red-50",
    href: "/admin/shipments",
    icon: CreditCard,
  },
  {
    label: "Payment Approval",
    group: "Shipment",
    value: 2,
    colorHex: "#2563EB",
    softBg: "bg-blue-50",
    href: "/admin/shipments",
    icon: FileCheck2,
  },
  {
    label: "Ready to Ship",
    group: "Shipment",
    value: 11,
    colorHex: "var(--brand-accent)",
    softBg: "bg-[var(--brand-accent)]/10",
    href: "/admin/shipments",
    icon: PackageCheck,
  },
  {
    label: "Shipped",
    group: "Shipment",
    value: 184,
    colorHex: "var(--dark-main)",
    softBg: "bg-slate-100",
    href: "/admin/shipments",
    icon: Ship,
  },
  {
    label: "Pickup Requested",
    group: "Pickup",
    value: 5,
    colorHex: "#D97706",
    softBg: "bg-amber-50",
    href: "/admin/shopping",
    icon: Truck,
  },
  {
    label: "Shopping Requested",
    group: "Assist Purchase",
    value: 7,
    colorHex: "#D97706",
    softBg: "bg-amber-50",
    href: "/admin/shopping",
    icon: ShoppingCart,
  },
  {
    label: "Quotation Confirm",
    group: "Assist Purchase",
    value: 3,
    colorHex: "var(--brand-accent)",
    softBg: "bg-[var(--brand-accent)]/10",
    href: "/admin/shopping",
    icon: PackageCheck,
  },
  {
    label: "Payment Approval",
    group: "Assist Purchase",
    value: 2,
    colorHex: "#2563EB",
    softBg: "bg-blue-50",
    href: "/admin/shopping",
    icon: FileCheck2,
  },
];

const DEMO_PKG_SHIPPED = [42, 55, 68, 61, 74, 83, 91, 102, 95, 114, 128, 136];
const DEMO_PKG_RECEIVED = [48, 62, 73, 66, 82, 89, 98, 110, 104, 121, 134, 142];
const DEMO_SHP_SHIPPED = [12, 16, 19, 15, 22, 24, 26, 29, 27, 31, 33, 35];
const DEMO_SHP_RECEIVED = [10, 14, 17, 14, 19, 21, 24, 26, 25, 28, 30, 32];
const ZERO_SERIES = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

function buildScale(values: number[], minMax: number): { yMax: number; yTicks: number[] } {
  const peak = Math.max(minMax, ...values);
  const step = Math.ceil(peak / 4 / 5) * 5 || 5;
  const yMax = step * 4;
  return { yMax, yTicks: [0, step, step * 2, step * 3, yMax] };
}

export default function AdminDashboardPage() {
  const [cards, setCards] = useState(METRIC_CARDS);
  const [chartYear, setChartYear] = useState<number>(new Date().getFullYear());
  const [pkgChart, setPkgChart] = useState<{ shipped: number[]; received: number[] }>({
    shipped: DEMO_PKG_SHIPPED,
    received: DEMO_PKG_RECEIVED,
  });
  const [shpChart, setShpChart] = useState<{ shipped: number[]; received: number[] }>({
    shipped: DEMO_SHP_SHIPPED,
    received: DEMO_SHP_RECEIVED,
  });
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(() => hasAuthToken());

  useEffect(() => {
    if (!hasAuthToken()) {
      setLoading(false);
      return;
    }
    setLoading(true);

    apiFetch<{
      metrics?: Record<string, number>;
      charts?: {
        year?: number;
        packages?: { shipped?: number[]; received?: number[] };
        shipments?: { shipped?: number[]; received?: number[] };
      };
    }>("/admin/dashboard/metrics")
      .then((res) => {
        setLoadError(null);
        const m = res.metrics ?? {};
        setCards((prev) =>
          prev.map((card) => {
            if (card.label === "Customers" && typeof m.customers === "number") {
              return { ...card, value: m.customers };
            }
            if (card.label === "Draft" && typeof m.packagesDraft === "number") {
              return { ...card, value: m.packagesDraft };
            }
            if (card.label === "Action Required" && typeof m.packagesActionReq === "number") {
              return { ...card, value: m.packagesActionReq };
            }
            if (card.label === "Ship Request" && typeof m.shipmentsRequest === "number") {
              return { ...card, value: m.shipmentsRequest };
            }
            if (card.label === "Payment Pending" && typeof m.shipmentsPayUnpaid === "number") {
              return { ...card, value: m.shipmentsPayUnpaid };
            }
            if (
              card.label === "Payment Approval" &&
              card.group === "Shipment" &&
              typeof m.invoicesApproval === "number"
            ) {
              return { ...card, value: m.invoicesApproval };
            }
            if (
              card.label === "Payment Approval" &&
              card.group === "Assist Purchase" &&
              typeof m.assistPayApproval === "number"
            ) {
              return { ...card, value: m.assistPayApproval };
            }
            if (card.label === "Ready to Ship" && typeof m.shipmentsReady === "number") {
              return { ...card, value: m.shipmentsReady };
            }
            if (card.label === "Shipped" && typeof m.shipmentsShipped === "number") {
              return { ...card, value: m.shipmentsShipped };
            }
            if (card.label === "Pickup Requested" && typeof m.pickupRequested === "number") {
              return { ...card, value: m.pickupRequested };
            }
            if (card.label === "Shopping Requested" && typeof m.shoppingRequested === "number") {
              return { ...card, value: m.shoppingRequested };
            }
            if (card.label === "Quotation Confirm" && typeof m.shoppingQuoted === "number") {
              return { ...card, value: m.shoppingQuoted };
            }
            return card;
          })
        );
        if (res.charts) {
          if (typeof res.charts.year === "number") setChartYear(res.charts.year);
          if (res.charts.packages) {
            setPkgChart({
              shipped: res.charts.packages.shipped ?? ZERO_SERIES,
              received: res.charts.packages.received ?? ZERO_SERIES,
            });
          }
          if (res.charts.shipments) {
            setShpChart({
              shipped: res.charts.shipments.shipped ?? ZERO_SERIES,
              received: res.charts.shipments.received ?? ZERO_SERIES,
            });
          }
        }
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load dashboard metrics");
      })
      .finally(() => setLoading(false));
  }, []);

  const pkgScale = buildScale([...pkgChart.shipped, ...pkgChart.received], 20);
  const shpScale = buildScale([...shpChart.shipped, ...shpChart.received], 20);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--dark-main)]">Dashboard</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Operations &amp; Tangerang warehouse overview
        </p>
      </div>

      {loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {loadError}
        </div>
      )}

      {/* 12 Uniform Light-Mode KPI Cards (4x3 grid) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={`${card.group}-${card.label}`}
              href={card.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-[var(--brand-accent)]"
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.softBg}`}
                  style={{ color: card.colorHex }}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="tabular-nums text-3xl font-bold tracking-tight text-[var(--dark-main)]">
                  {loading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-slate-200/80 align-middle" />
                  ) : (
                    card.value
                  )}
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--dark-main)]">{card.label}</p>
                  <p className="text-[11px] text-slate-500">{card.group}</p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors group-hover:text-[var(--brand-accent)]">
                  View <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* 2 Area Charts (Shipped vs Received) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <AdminAreaChart
          title="Packages"
          yearLabel={`Year ${chartYear}`}
          yMax={pkgScale.yMax}
          yTicks={pkgScale.yTicks}
          months={MONTHS}
          series={[
            {
              name: "Shipped",
              color: "var(--brand-accent)",
              data: pkgChart.shipped,
            },
            {
              name: "Received",
              color: "var(--dark-main)",
              data: pkgChart.received,
            },
          ]}
        />

        <AdminAreaChart
          title="Shipments"
          yearLabel={`Year ${chartYear}`}
          yMax={shpScale.yMax}
          yTicks={shpScale.yTicks}
          months={MONTHS}
          series={[
            {
              name: "Shipped",
              color: "var(--brand-accent)",
              data: shpChart.shipped,
            },
            {
              name: "Received",
              color: "#3B82F6",
              data: shpChart.received,
            },
          ]}
        />
      </div>
    </div>
  );
}
