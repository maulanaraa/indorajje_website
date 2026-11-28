import Link from "next/link";
import { WarehouseAddressCard } from "@/components/WarehouseAddressCard";
import {
  INITIAL_ASSISTED_REQUESTS,
  INITIAL_INVOICES,
  INITIAL_SHIPMENTS,
  INITIAL_WAREHOUSE_PACKAGES,
} from "@/data/mock-dashboard";
import { ArrowRight } from "lucide-react";

export default function DashboardOverviewPage() {
  const readyPackages = INITIAL_WAREHOUSE_PACKAGES.filter((p) => p.status === "READY_TO_SHIP").length;
  const pendingQuotes = INITIAL_ASSISTED_REQUESTS.filter((r) => r.status === "QUOTED").length;
  const unpaidInvoices = INITIAL_INVOICES.filter((i) => i.status === "UNPAID").length;
  const activeShipments = INITIAL_SHIPMENTS.filter((s) => s.status !== "DELIVERED").length;

  const stats = [
    { label: "Packages Ready", value: readyPackages, href: "/dashboard/warehouse" },
    { label: "Pending Quotes", value: pendingQuotes, href: "/dashboard/assisted-shopping" },
    { label: "Unpaid Invoices", value: unpaidInvoices, href: "/dashboard/invoices" },
    { label: "Active Shipments", value: activeShipments, href: "/dashboard/shipments" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-[#2cac66]"
          >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="tabular-nums text-2xl font-bold text-[#05051e]">
                {item.value}
              </span>
              <ArrowRight className="h-4 w-4 text-[#2cac66]" />
            </div>
          </Link>
        ))}
      </div>

      <WarehouseAddressCard />
    </div>
  );
}
