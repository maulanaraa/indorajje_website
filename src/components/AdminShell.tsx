"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import {
  apiFetch,
  clearStoredAuth,
  getStoredAuth,
  logoutSession,
  setStoredAuth,
  type AuthUser,
} from "@/lib/api-client";
import { FloatingToast, type FloatingToastVariant } from "@/components/FloatingToast";
import {
  Bell,
  FileSpreadsheet,
  Gauge,
  KeyRound,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Search,
  Settings,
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
    subItems: [{ label: "Packages", href: "/admin/packages" }],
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
      { label: "Pickup Requests", href: "/admin/shopping/pickup" },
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
    key: "settings",
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    subItems: [{ label: "API Keys & Integrations", href: "/admin/settings" }],
  },
];

interface AdminNotification {
  id: string;
  title: string;
  href: string;
  time: string;
  isRead: boolean;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [exportTabOverride, setExportTabOverride] = useState<boolean | null>(null);
  const [preArrivalsOverride, setPreArrivalsOverride] = useState<boolean | null>(null);
  const [mySuiteTariffOverride, setMySuiteTariffOverride] = useState<boolean | null>(null);
  const [reportsTypeOverride, setReportsTypeOverride] = useState<string | null>(null);
  const urlSearch = useSyncExternalStore(
    (cb) => {
      window.addEventListener("popstate", cb);
      return () => window.removeEventListener("popstate", cb);
    },
    () => (typeof window !== "undefined" ? window.location.search : ""),
    () => ""
  );
  const isExportTab =
    pathname === "/admin/shipments" && exportTabOverride !== null
      ? exportTabOverride
      : urlSearch.includes("tab=export");
  const isPreArrivalsTab =
    pathname === "/admin/packages" && preArrivalsOverride !== null
      ? preArrivalsOverride
      : urlSearch.includes("tab=pre_arrivals") || urlSearch.includes("tab=pre-arrival");

  const isPickupRoute = pathname.startsWith("/admin/shopping/pickup");
  const isTariffsTab =
    pathname === "/admin/my-suite" && mySuiteTariffOverride !== null
      ? mySuiteTariffOverride
      : urlSearch.includes("tab=tariffs");
  const activeReportType =
    pathname === "/admin/reports" && reportsTypeOverride !== null
      ? reportsTypeOverride
      : new URLSearchParams(urlSearch).get("type") || "revenue";
  const isExportRoute = pathname.startsWith("/admin/shipments/export") || isExportTab;
  const isPreArrivalsRoute = pathname.startsWith("/admin/packages") && isPreArrivalsTab;
  const isDetailPage =
    pathname.startsWith("/admin/shipments/export/") ||
    pathname.startsWith("/admin/shopping/pickup/") ||
    (pathname !== "/admin/shopping/pickup" &&
      /^\/admin\/(shipments|packages|shopping)\/[^/]+$/.test(pathname));

  const breadcrumbTrail: Array<{ label: string; href?: string }> = (() => {
    if (pathname === "/admin/shopping/pickup") {
      return [{ label: "Pickup Request", href: "/admin/shopping/pickup" }, { label: "All" }];
    }
    if (pathname.startsWith("/admin/shopping/pickup/")) {
      return [
        { label: "Pickup Requests", href: "/admin/shopping/pickup" },
        { label: pathname.split("/").pop() || "View" },
      ];
    }
    if (pathname === "/admin/shopping") {
      return [{ label: "Shopping Request", href: "/admin/shopping" }, { label: "All" }];
    }
    if (pathname.startsWith("/admin/shopping/")) {
      return [
        { label: "Shopping Requests", href: "/admin/shopping" },
        { label: pathname.split("/").pop() || "View" },
      ];
    }
    if (pathname.startsWith("/admin/shipments/export/")) {
      return [
        { label: "Shipment", href: "/admin/shipments" },
        { label: "Export", href: "/admin/shipments?tab=export" },
        { label: "View" },
      ];
    }
    if (isExportRoute) {
      return [{ label: "Shipment", href: "/admin/shipments" }, { label: "Export" }];
    }
    if (pathname === "/admin/shipments") {
      return [{ label: "Shipments", href: "/admin/shipments" }, { label: "All" }];
    }
    if (pathname.startsWith("/admin/shipments/")) {
      return [
        { label: "Shipments", href: "/admin/shipments" },
        { label: pathname.split("/").pop() || "View" },
      ];
    }
    if (isPreArrivalsRoute) {
      return [{ label: "Pre Arrivals", href: "/admin/packages?tab=pre_arrivals" }, { label: "All" }];
    }
    if (pathname === "/admin/packages") {
      return [{ label: "Packages", href: "/admin/packages" }, { label: "All" }];
    }
    if (pathname.startsWith("/admin/packages/")) {
      return [
        { label: "Packages", href: "/admin/packages" },
        { label: pathname.split("/").pop() || "View" },
      ];
    }
    const fallbackLabel =
      (
        ADMIN_NAV.find((g) => (g.href !== "/admin" ? pathname.startsWith(g.href) : pathname === "/admin")) ||
        ADMIN_NAV[0]
      ).label;
    return [{ label: "Admin" }, { label: fallbackLabel }];
  })();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenu, setOpenMenu] = useState<"notifications" | "profile" | null>(null);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [pwSaved, setPwSaved] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwLoading, setPwLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored.accessToken) {
      router.replace("/admin/login");
      return;
    }

    apiFetch<{ user: AuthUser }>("/auth/me")
      .then((res) => {
        if (!res.user || (res.user.role !== "ADMIN" && res.user.role !== "SUPER_ADMIN")) {
          if (res.user?.role === "CUSTOMER") {
            router.replace("/dashboard");
          } else {
            clearStoredAuth();
            router.replace("/admin/login");
          }
          return;
        }
        setUser(res.user);
        setStoredAuth({ user: res.user });
        setAuthReady(true);
      })
      .catch(() => {
        clearStoredAuth();
        router.replace("/admin/login");
      });

    apiFetch<{
      notifications?: Array<{ id: string; title: string; href?: string; link?: string; createdAt: string; isRead: boolean }>;
      items?: Array<{ id: string; title: string; href?: string; link?: string; createdAt: string; isRead: boolean }>;
    }>("/notifications")
      .then((res) => {
        const list = res.notifications ?? res.items;
        if (Array.isArray(list)) {
          setNotifications(
            list.map((item) => ({
              id: item.id,
              title: item.title,
              href: item.href || item.link || "/admin",
              time: new Date(item.createdAt).toLocaleString(),
              isRead: item.isRead,
            }))
          );
        }
      })
      .catch(() => {});
  }, [router]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  async function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (getStoredAuth().accessToken) {
      apiFetch("/notifications/read-all", { method: "POST" }).catch(() => {});
    }
  }

  async function handleMarkOneRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    if (getStoredAuth().accessToken) {
      apiFetch(`/notifications/${id}/read`, { method: "POST" }).catch(() => {});
    }
  }

  const [shellToast, setShellToast] = useState<{ msg: string; variant: FloatingToastVariant } | null>(null);

  function showShellToast(msg: string, variant: FloatingToastVariant = "success") {
    setShellToast({ msg, variant });
    setTimeout(() => setShellToast(null), 3500);
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPwError(null);
    if (newPassword !== confirmPassword) {
      setPwError("Konfirmasi password tidak cocok.");
      showShellToast("Konfirmasi password tidak cocok.", "error");
      return;
    }
    if (!getStoredAuth().accessToken) {
      setPwSaved(true);
      showShellToast("Password updated successfully.", "success");
      return;
    }
    setPwLoading(true);
    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwSaved(true);
      setPwModalOpen(false);
      showShellToast("Password updated successfully.", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengubah password.";
      setPwError(msg);
      showShellToast(msg, "error");
    } finally {
      setPwLoading(false);
    }
  }

  const activeGroup =
    ADMIN_NAV.find((g) =>
      g.href === "/admin" ? pathname === "/admin" : pathname.startsWith(g.href)
    ) ?? ADMIN_NAV[0];

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f9f9ff] text-xs font-medium text-slate-500">
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="portal-theme admin-portal flex min-h-screen overflow-x-clip bg-[#f9f9ff] text-[var(--dark-main)] tracking-[-0.02em]">
      <FloatingToast
        message={shellToast?.msg ?? null}
        variant={shellToast?.variant ?? "success"}
        onClose={() => setShellToast(null)}
      />
      {/* Primary Light Icon + Label Rail (Desktop md+) */}
      <aside className="sticky top-0 hidden h-screen overflow-y-auto md:flex w-[88px] shrink-0 flex-col items-center border-r border-slate-200 bg-white py-5 text-slate-600">
        <Link href="/" title="Back to Home" className="mb-6 flex flex-col items-center transition-transform hover:scale-105">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/indoraajje-express-logo.jpg"
            alt="IndoRaajje Express"
            width={36}
            height={36}
            className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200"
          />
        </Link>

        <nav className="flex w-full flex-col gap-1.5 px-2">
          {ADMIN_NAV.filter((item) => item.key !== "settings" || user?.role === "SUPER_ADMIN").map((item) => {
            const Icon = item.icon;
            const isActive = item.key === activeGroup.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-center text-[11px] transition-colors ${
                  isActive
                    ? "bg-gradient-to-br from-[#00558B] via-[#0068A8] to-[#0077BE] font-semibold text-white shadow-sm"
                    : "font-medium text-slate-600 hover:bg-slate-100 hover:text-[#0068A8]"
                }`}
              >
                <Icon
                  className={`h-[19px] w-[19px] ${
                    isActive ? "text-white" : "text-slate-500"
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
        <aside className="sticky top-0 hidden h-screen overflow-y-auto w-56 shrink-0 border-r border-slate-200 bg-white px-4 py-5 md:block">
          <p className="px-2 text-sm font-bold text-[var(--dark-main)]">{activeGroup.label}</p>
          <ul className="mt-4 space-y-1">
            {activeGroup.subItems.map((sub, idx) => {
              const subActive =
                activeGroup.key === "shipments"
                  ? sub.href.includes("tab=export")
                    ? isExportRoute
                    : !isExportRoute
                  : activeGroup.key === "packages"
                  ? sub.href.includes("tab=pre_arrivals")
                    ? isPreArrivalsRoute
                    : !isPreArrivalsRoute
                  : activeGroup.key === "requests"
                  ? sub.href.startsWith("/admin/shopping/pickup")
                    ? isPickupRoute
                    : !isPickupRoute
                  : activeGroup.key === "my-suite"
                  ? sub.href.includes("tab=tariffs")
                    ? isTariffsTab
                    : !isTariffsTab
                  : activeGroup.key === "reports"
                  ? sub.href.includes(`type=${activeReportType}`)
                  : idx === 0;
              return (
                <li key={sub.label}>
                  <Link
                    href={sub.href}
                    onClick={() => {
                      if (activeGroup.key === "shipments") {
                        setExportTabOverride(sub.href.includes("tab=export"));
                      } else if (activeGroup.key === "packages") {
                        setPreArrivalsOverride(sub.href.includes("tab=pre_arrivals"));
                      } else if (activeGroup.key === "my-suite") {
                        setMySuiteTariffOverride(sub.href.includes("tab=tariffs"));
                      } else if (activeGroup.key === "reports") {
                        const t = sub.href.split("type=")[1] || "revenue";
                        setReportsTypeOverride(t);
                      }
                    }}
                    className={`block rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                      subActive
                        ? "bg-gradient-to-r from-[#00558B] via-[#0068A8] to-[#0077BE] font-semibold text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[var(--dark-main)]"
                    }`}
                  >
                    {sub.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 rounded-xl border border-slate-200 bg-[#f9f9ff] p-3.5 text-xs">
            <p className="font-semibold text-[var(--dark-main)]">INDORAAJJE HUB</p>
            <p className="mt-0.5 text-[11px] text-slate-500">Tangerang Warehouse · ID</p>
          </div>
        </aside>
      )}

      {/* Mobile Slide-Over Navigation Drawer (< md) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col overflow-y-auto border-r border-slate-200 bg-white p-5 text-slate-800 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/indoraajje-icon-transparent.png"
                  alt="IndoRaajje"
                  width={28}
                  height={28}
                  className="h-7 w-7 rounded-[6px] object-contain"
                />
                <span className="text-sm font-bold tracking-wide text-[#00528A]">INDORAAJJE ADMIN</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-3">
              {ADMIN_NAV.filter((group) => group.key !== "settings" || user?.role === "SUPER_ADMIN").map((group) => {
                const Icon = group.icon;
                const isActiveGroup = group.key === activeGroup.key;
                return (
                  <div key={group.key} className="space-y-1">
                    <Link
                      href={group.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold ${
                        isActiveGroup
                          ? "bg-gradient-to-r from-[#00558B] via-[#0068A8] to-[#0077BE] text-white shadow-xs"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{group.label}</span>
                    </Link>
                    {group.subItems.length > 1 && (
                      <div className="ml-6 space-y-0.5 border-l border-slate-200 pl-3">
                        {group.subItems.map((sub) => (
                          <Link
                            key={sub.label}
                            href={sub.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block rounded-md px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100 hover:text-[#0068A8]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 text-[var(--dark-main)] sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 768) {
                  setMobileMenuOpen((p) => !p);
                } else {
                  setDrawerOpen((p) => !p);
                }
              }}
              aria-label="Toggle submenu"
              className="rounded-full p-2 text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center text-sm font-medium text-slate-500">
              {breadcrumbTrail.map((crumb, i) => (
                <span key={crumb.label} className="inline-flex items-center">
                  {i > 0 && <span className="mx-1.5 opacity-40">/</span>}
                  {crumb.href && i < breadcrumbTrail.length - 1 ? (
                    <Link href={crumb.href} className="hover:text-[var(--dark-main)]">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-[var(--dark-main)]">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          {!isDetailPage && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent("admin:search", { detail: searchQuery.trim() }));
              }}
              className="hidden max-w-md flex-1 sm:block"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    window.dispatchEvent(new CustomEvent("admin:search", { detail: next.trim() }));
                  }}
                  placeholder={
                    isExportRoute
                      ? "Search"
                      : pathname.startsWith("/admin/shipments")
                      ? "Search by shipment no, tracking or suite no"
                      : isPreArrivalsRoute
                      ? "Search by otp no, tracking or suite no"
                      : pathname.startsWith("/admin/packages")
                      ? "Search by package no, tracking or suite no"
                      : pathname.startsWith("/admin/customers")
                      ? "Search by name, email, phone or suite no"
                      : "Search package, shipment, suite no..."
                  }
                  className="w-full rounded-md bg-slate-100 py-2 pl-9 pr-4 text-sm text-[var(--dark-main)] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
                />
              </div>
            </form>
          )}

          <div className="relative z-50 flex items-center gap-3">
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
                  <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand-accent)] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {openMenu === "notifications" && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 text-[var(--dark-main)] shadow-lg z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 px-1">
                    <span className="text-xs font-semibold text-[var(--dark-main)]">
                      Notifications ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-medium text-[var(--brand-accent)] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 space-y-1">
                    {notifications.length === 0 ? (
                      <p className="px-2 py-4 text-center text-xs text-slate-400">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((item) => {
                      const isUnread = !item.isRead;
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            handleMarkOneRead(item.id);
                            setOpenMenu(null);
                          }}
                          className={`flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                            isUnread ? "bg-[var(--brand-accent)]/5 hover:bg-[var(--brand-accent)]/10" : "hover:bg-[#f9f9ff]"
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              isUnread ? "bg-[var(--brand-accent)]" : "bg-slate-200"
                            }`}
                          />
                          <div>
                            <p className="text-xs font-medium text-[var(--dark-main)]">{item.title}</p>
                            <p className="mt-0.5 text-[11px] text-slate-400">{item.time}</p>
                          </div>
                        </Link>
                      );
                    }))}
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
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--dark-main)] border border-white/20 text-xs font-semibold text-white hover:ring-2 hover:ring-[var(--brand-accent)]/50 transition-all cursor-pointer"
              >
                AD
              </button>

              {openMenu === "profile" && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 text-[var(--dark-main)] shadow-lg z-50">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[var(--dark-main)]">
                        {user?.name || "Admin IndoRaajje"}
                      </p>
                      <span className="rounded-full bg-[var(--brand-accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--brand-accent-dark)]">
                        {user?.role || "STAFF"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {user?.email || "staff@indoraajje.id"}
                    </p>
                  </div>
                  <div className="py-1 text-xs space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        setPwSaved(false);
                        setPwModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-slate-700 hover:bg-[#f9f9ff] hover:text-[var(--dark-main)] cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                      <span>Change Password</span>
                    </button>
                  </div>
                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        setOpenMenu(null);
                        await logoutSession();
                        router.push("/admin/login");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </button>
                    <p className="px-3 pb-1 pt-1.5 text-[10px] font-medium text-slate-400">
                      IndoRaajje Admin · v1.0.9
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
            onSubmit={handlePasswordSubmit}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[var(--dark-main)]">Change Password</h2>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {pwSaved ? (
              <p className="rounded-xl bg-[var(--brand-accent)]/10 px-4 py-3 text-xs font-semibold text-[var(--brand-accent-dark)]">
                Password updated successfully.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                {pwError && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{pwError}</p>
                )}
                <div>
                  <label className="mb-1 block font-medium text-slate-600">Current Password *</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">New Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-600">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none"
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
                    disabled={pwLoading}
                    className="rounded-full bg-[var(--brand-accent)] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    {pwLoading ? "Updating..." : "Update Password"}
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
