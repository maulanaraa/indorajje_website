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

export default function AdminDashboardPage() {
  const [cards, setCards] = useState(METRIC_CARDS);

  useEffect(() => {
    if (!hasAuthToken()) return;
    apiFetch<Record<string, number>>("/admin/dashboard/metrics")
      .then((m) => {
        setCards((prev) =>
          prev.map((card) => {
            if (card.label === "Customers" && typeof m.customers === "number") {
              return { ...card, value: m.customers };
            }
            if (card.label === "Draft" && typeof m.packagesDraft === "number") {
              return { ...card, value: m.packagesDraft };
            }
            if (card.label === "Action Required" && typeof m.packagesActionRequired === "number") {
              return { ...card, value: m.packagesActionRequired };
            }
            if (card.label === "Ship Request" && typeof m.shipmentsRequested === "number") {
              return { ...card, value: m.shipmentsRequested };
            }
            if (card.label === "Payment Pending" && typeof m.invoicesUnpaid === "number") {
              return { ...card, value: m.invoicesUnpaid };
            }
            if (card.label === "Payment Approval" && typeof m.invoicesPendingApproval === "number") {
              return { ...card, value: m.invoicesPendingApproval };
            }
            if (card.label === "Ready to Ship" && typeof m.packagesReady === "number") {
              return { ...card, value: m.packagesReady };
            }
            if (card.label === "Shipped" && typeof m.shipmentsShipped === "number") {
              return { ...card, value: m.shipmentsShipped };
            }
            if (card.label === "Shopping Requested" && typeof m.shoppingPendingQuote === "number") {
              return { ...card, value: m.shoppingPendingQuote };
            }
            return card;
          })
        );
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--dark-main)]">Dashboard</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Operations &amp; Tangerang warehouse overview
        </p>
      </div>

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
                  {card.value}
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
          yearLabel="Year 2026"
          yMax={150}
          yTicks={[0, 30, 60, 90, 120, 150]}
          months={MONTHS}
          series={[
            {
              name: "Shipped",
              color: "var(--brand-accent)",
              data: [42, 55, 68, 61, 74, 83, 91, 102, 95, 114, 128, 136],
            },
            {
              name: "Received",
              color: "var(--dark-main)",
              data: [48, 62, 73, 66, 82, 89, 98, 110, 104, 121, 134, 142],
            },
          ]}
        />

        <AdminAreaChart
          title="Shipments"
          yearLabel="Year 2026"
          yMax={36}
          yTicks={[0, 9, 18, 27, 36]}
          months={MONTHS}
          series={[
            {
              name: "Shipped",
              color: "var(--brand-accent)",
              data: [12, 16, 19, 15, 22, 24, 26, 29, 27, 31, 33, 35],
            },
            {
              name: "Received",
              color: "#3B82F6",
              data: [10, 14, 17, 14, 19, 21, 24, 26, 25, 28, 30, 32],
            },
          ]}
        />
      </div>
    </div>
  );
}
