"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  FileSpreadsheet,
  Gauge,
  KeyRound,
  ListTodo,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Search,
  ShoppingCart,
  UserRound,
  Warehouse,
  X,
} from "lucide-react";

interface NavGroup {
  key: string;
  label: string;
  href: string;
  icon: typeof Gauge;
  subItems: { label: string; href: string }[];
}

const ADMIN_NAV: NavGroup[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/admin",
    icon: Gauge,
    subItems: [{ label: "Dashboard", href: "/admin" }],
  },
  {
    key: "packages",
    label: "Packages",
    href: "/admin/packages",
    icon: Package,
    subItems: [
      { label: "Packages", href: "/admin/packages" },
      { label: "Pre Arrivals", href: "/admin/packages?tab=pre_arrivals" },
    ],
  },
  {
    key: "shipments",
    label: "Shipments",
    href: "/admin/shipments",
    icon: PackageCheck,
    subItems: [
      { label: "Shipments", href: "/admin/shipments" },
      { label: "Shipment Export", href: "/admin/shipments?tab=export" },
    ],
  },
  {
    key: "requests",
    label: "Requests",
    href: "/admin/shopping",
    icon: ShoppingCart,
    subItems: [
      { label: "Shopping Requests", href: "/admin/shopping" },
      { label: "Pickup Requests", href: "/admin/shopping?tab=pickup" },
    ],
  },
  {
    key: "my-suite",
    label: "My Suite",
    href: "/admin/my-suite",
    icon: Warehouse,
    subItems: [
      { label: "Racks", href: "/admin/my-suite" },
      { label: "Tariffs & Charges", href: "/admin/my-suite?tab=tariffs" },
    ],
  },
  {
    key: "customers",
    label: "Customers",
    href: "/admin/customers",
    icon: UserRound,
    subItems: [{ label: "Customers", href: "/admin/customers" }],
  },
  {
    key: "reports",
    label: "Reports",
    href: "/admin/reports",
    icon: FileSpreadsheet,
    subItems: [
      { label: "Revenue Report", href: "/admin/reports?type=revenue" },
      { label: "Shopping Request Report", href: "/admin/reports?type=shopping" },
      { label: "Packages Report", href: "/admin/reports?type=packages" },
      { label: "Customers Report", href: "/admin/reports?type=customers" },
    ],
  },
  {
    key: "master",
    label: "Master",
    href: "/admin/my-suite",
    icon: ListTodo,
    subItems: [{ label: "Racks", href: "/admin/my-suite" }],
  },
];

const ADMIN_NOTIFICATIONS = [
  {
    id: "n1",
    title: "2 Shipments waiting Payment Approval",
    time: "5m ago",
    href: "/admin/shipments",
  },
  {
    id: "n2",
    title: "3 Packages marked Action Required",
    time: "18m ago",
    href: "/admin/packages",
  },
  {
    id: "n3",
    title: "7 Assisted Shopping requests pending",
    time: "1h ago",
    href: "/admin/shopping",
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [openMenu, setOpenMenu] = useState<"notifications" | "profile" | null>(null);
  const [unreadIds, setUnreadIds] = useState<string[]>(ADMIN_NOTIFICATIONS.map((n) => n.id));
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [pwSaved, setPwSaved] = useState(false);

  const unreadCount = unreadIds.length;

  const activeGroup =
    ADMIN_NAV.find((g) =>
      g.href === "/admin" ? pathname === "/admin" : pathname.startsWith(g.href)
    ) ?? ADMIN_NAV[0];

  return (
    <div className="flex min-h-screen bg-[#f9f9ff] text-[#05051e] tracking-[-0.02em]">
      {/* Primary Dark #05051e Icon + Label Rail */}
      <aside className="flex w-[88px] shrink-0 flex-col items-center bg-[#05051e] py-5 text-[#f9f9ff]">
        <Link href="/" title="Back to Home" className="mb-6 flex flex-col items-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 transition-colors hover:border-[#2cac66]/60">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="#2cac66" />
              <path d="M12 6.5L17.5 12L12 17.5L6.5 12L12 6.5Z" fill="#05051e" />
            </svg>
          </span>
        </Link>

        <nav className="flex w-full flex-col gap-1.5 px-2">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === activeGroup.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-center text-[11px] transition-colors ${
                  isActive
                    ? "bg-[#2cac66]/20 font-semibold text-[#2cac66]"
                    : "font-normal text-[#f9f9ff]/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-[19px] w-[19px] ${
                    isActive ? "text-[#2cac66]" : "text-[#f9f9ff]/65"
                  }`}
                  strokeWidth={1.75}
                />
                <span className="leading-tight">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Secondary Submenu Drawer */}
      {drawerOpen && (
        <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white px-4 py-5 md:block">
          <p className="px-2 text-sm font-bold text-[#05051e]">{activeGroup.label}</p>
          <ul className="mt-4 space-y-1">
            {activeGroup.subItems.map((sub, idx) => (
              <li key={sub.label}>
                <Link
                  href={sub.href}
                  className={`block rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                    idx === 0
                      ? "bg-[#2cac66]/10 font-semibold text-[#1c7c48]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#05051e]"
                  }`}
                >
                  {sub.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-xl border border-slate-200 bg-[#f9f9ff] p-3.5 text-xs">
            <p className="font-semibold text-[#05051e]">INDORAJJE HUB</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Tangerang Warehouse · ID</p>
          </div>
        </aside>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 text-[#05051e] sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen((p) => !p)}
              aria-label="Toggle submenu"
              className="rounded-full p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-500">
              Admin <span className="mx-1 opacity-40">/</span>{" "}
              <span className="font-semibold text-[#05051e]">
                {activeGroup.label}
              </span>
            </span>
          </div>

          <div className="hidden max-w-md flex-1 sm:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search package, shipment, suite no..."
                className="w-full rounded-full border border-slate-200 bg-[#f9f9ff] py-2 pl-10 pr-4 text-sm text-[#05051e] placeholder:text-slate-400 focus:border-[#2cac66] focus:outline-none"
              />
            </div>
          </div>

          <div className="relative z-50 flex items-center gap-3">
            <Link
              href="/dashboard"
              className="hidden rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-[#05051e] hover:border-[#2cac66] transition-colors sm:inline-block"
            >
              Customer Portal
            </Link>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() =>
                  setOpenMenu((prev) => (prev === "notifications" ? null : "notifications"))
                }
                className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2cac66] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {openMenu === "notifications" && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 text-[#05051e] shadow-lg z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 px-1">
                    <span className="text-xs font-semibold text-[#05051e]">
                      Notifications ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setUnreadIds([])}
                        className="text-[11px] font-medium text-[#2cac66] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-1">
                    {ADMIN_NOTIFICATIONS.map((item) => {
                      const isUnread = unreadIds.includes(item.id);
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            setUnreadIds((prev) => prev.filter((id) => id !== item.id));
                            setOpenMenu(null);
                          }}
                          className={`flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                            isUnread ? "bg-[#2cac66]/5 hover:bg-[#2cac66]/10" : "hover:bg-[#f9f9ff]"
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              isUnread ? "bg-[#2cac66]" : "bg-slate-200"
                            }`}
                          />
                          <div>
                            <p className="text-xs font-medium text-[#05051e]">{item.title}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">{item.time}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Dropdown (matching admin.shopme.mv) */}
            <div className="relative">
              <button
                type="button"
                aria-label="Admin profile menu"
                onClick={() => setOpenMenu((prev) => (prev === "profile" ? null : "profile"))}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#05051e] border border-white/20 text-xs font-semibold text-white hover:ring-2 hover:ring-[#2cac66]/50 transition-all cursor-pointer"
              >
                AD
              </button>

              {openMenu === "profile" && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 text-[#05051e] shadow-lg z-50">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="text-xs font-semibold text-[#05051e]">Admin IndoRajje</p>
                    <p className="text-[11px] text-slate-500">staff@indoraajje.id</p>
                  </div>
                  <div className="py-1 text-xs space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setPwSaved(false);
                        setPwModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-slate-700 hover:bg-[#f9f9ff] hover:text-[#05051e] cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                      <span>Change Password</span>
                    </button>
                  </div>
                  <div className="border-t border-slate-100 pt-1">
                    <Link
                      href="/admin/login"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </Link>
                    <p className="px-3 pb-1 pt-1.5 text-[10px] font-medium text-slate-400">
                      IndoRajje Admin · v1.0.9
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6">{children}</main>
      </div>

      {/* Click-outside backdrop for header dropdowns */}
      {openMenu && (
        <div
          aria-hidden="true"
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-40"
        />
      )}

      {/* Change Password Modal */}
      {pwModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPwSaved(true);
            }}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#05051e]">Change Password</h2>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {pwSaved ? (
              <p className="rounded-xl bg-[#2cac66]/10 px-4 py-3 text-xs font-semibold text-[#1c7c48]">
                Password updated successfully.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Current Password *</label>
                  <input
                    type="password"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#2cac66] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">New Password *</label>
                  <input
                    type="password"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#2cac66] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#2cac66] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPwModalOpen(false)}
                    className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#2cac66] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
