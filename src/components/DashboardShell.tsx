"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { IndoRaajjeLogo } from "@/components/IndoRaajjeLogo";
import { DEMO_CUSTOMER } from "@/data/mock-dashboard";
import {
  apiFetch,
  clearStoredAuth,
  getStoredAuth,
  logoutSession,
  setStoredAuth,
  type AuthUser,
} from "@/lib/api-client";
import {
  Bell,
  Boxes,
  Check,
  Copy,
  LayoutDashboard,
  LogOut,
  PlaneTakeoff,
  ReceiptText,
  ShoppingBag,
  UserCheck,
} from "lucide-react";

type CustomerNotification = {
  id: string;
  title: string;
  body: string;
  href: string;
  isRead: boolean;
  createdAt: string;
};

const MENU_ITEMS = [
  { href: "/dashboard", label: "Overview & Suite", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/dashboard/assisted-shopping", label: "Assisted Shopping", shortLabel: "Shopping", icon: ShoppingBag },
  { href: "/dashboard/warehouse", label: "Warehouse & Ship", shortLabel: "Warehouse", icon: Boxes },
  { href: "/dashboard/shipments", label: "Shipment History", shortLabel: "Shipments", icon: PlaneTakeoff },
  { href: "/dashboard/invoices", label: "Invoices & Billing", shortLabel: "Invoices", icon: ReceiptText },
  { href: "/dashboard/account", label: "Account Information", shortLabel: "Account", icon: UserCheck },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [suiteCopied, setSuiteCopied] = useState(false);
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiFetch<{
        notifications?: CustomerNotification[];
        items?: CustomerNotification[];
        unreadCount: number;
      }>("/notifications");
      setNotifications(res.notifications || res.items || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // ignore transient polling errors
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [authReady, loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored.accessToken) {
      router.replace("/login");
      return;
    }
    apiFetch<{ user: AuthUser }>("/auth/me")
      .then((res) => {
        if (!res.user) {
          clearStoredAuth();
          router.replace("/login");
          return;
        }
        setUser(res.user);
        setStoredAuth({ user: res.user });
        setAuthReady(true);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message.toLowerCase() : "";
        if (!stored.user || msg.includes("401") || msg.includes("unauthorized") || msg.includes("token")) {
          clearStoredAuth();
          router.replace("/login");
          return;
        }
        setUser(stored.user);
        setAuthReady(true);
      });
  }, [router]);

  if (!authReady || loggingOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f9f9ff] text-xs font-medium text-slate-500">
        {loggingOut ? "Logging out..." : "Verifying session..."}
      </div>
    );
  }

  const displayName = user?.name || DEMO_CUSTOMER.name;
  const displaySuite = user?.suiteNo || DEMO_CUSTOMER.suiteId;

  async function handleCopySuite() {
    try {
      await navigator.clipboard.writeText(displaySuite);
      setSuiteCopied(true);
      setTimeout(() => setSuiteCopied(false), 1500);
    } catch {
      // Ignore if clipboard API is unavailable
    }
  }

  return (
    <div
      style={
        {
          "--brand-accent": "#0068A8",
          "--brand-accent-hover": "#005488",
        } as React.CSSProperties
      }
      className="portal-theme min-h-screen overflow-x-hidden bg-[#f0f0f0] text-[var(--dark-main)]"
    >
      {/* White Header Bar with Opsi-1 Blue & Red accents */}
      <header className="border-b border-slate-200 bg-white text-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-85">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/indoraajje-express-logo.jpg"
                alt="IndoRaajje Express"
                width={38}
                height={38}
                className="h-9.5 w-9.5 rounded-full object-cover"
              />
              <span className="flex flex-col leading-[0.95]">
                <span className="text-base font-extrabold tracking-tight text-[#0068A8]">
                  INDORAAJJE
                </span>
                <span className="-mt-0.5 text-[10px] font-bold tracking-[0.22em] text-[#E01A35]">
                  EXPRESS
                </span>
              </span>
            </Link>
            <nav className="hidden items-center gap-4 text-xs font-medium text-slate-600 sm:flex">
              <Link href="/track" className="hover:text-[var(--brand-accent)] transition-colors">
                Track Shipment
              </Link>
              <Link href="/rates" className="hover:text-[var(--brand-accent)] transition-colors">
                Shipping Rates
              </Link>
              <Link href="/faq" className="hover:text-[var(--brand-accent)] transition-colors">
                FAQ
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {user && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !notifOpen;
                    setNotifOpen(next);
                    if (next) loadNotifications();
                  }}
                  aria-label="Notifications"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-[#0066A1] hover:text-[#0066A1] transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E01A35] px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await apiFetch("/notifications/read-all", { method: "POST" });
                              setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                              setUnreadCount(0);
                            } catch {}
                          }}
                          className="text-xs font-medium text-[#0066A1] hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-slate-400">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={async () => {
                              if (!n.isRead) {
                                try {
                                  await apiFetch(`/notifications/${n.id}/read`, { method: "POST" });
                                  setNotifications((prev) =>
                                    prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
                                  );
                                  setUnreadCount((c) => Math.max(0, c - 1));
                                } catch {}
                              }
                              setNotifOpen(false);
                              if (n.href) router.push(n.href);
                            }}
                            className={`w-full text-left px-4 py-3 transition-colors hover:bg-slate-50 cursor-pointer ${
                              n.isRead ? "bg-white" : "bg-blue-50/40"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className={`text-xs font-semibold ${n.isRead ? "text-slate-700" : "text-slate-900"}`}>
                                {n.title}
                              </p>
                              {!n.isRead && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#E01A35]" />
                              )}
                            </div>
                            {n.body && (
                              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{n.body}</p>
                            )}
                            <p className="mt-1 text-[10px] text-slate-400">
                              {new Date(n.createdAt).toLocaleString()}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            {user && (
              <button
                type="button"
                onClick={async () => {
                  setLoggingOut(true);
                  setAuthReady(false);
                  await logoutSession();
                  setUser(null);
                  router.replace("/login");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#E01A35] hover:text-[#E01A35] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="min-w-0 lg:col-span-3 space-y-4">
            {/* Customer & Suite ID Card (Opsi 1: above sidebar on desktop, top on mobile) */}
            <div className="rounded-2xl bg-gradient-to-br from-[#00558B] via-[#0068A8] to-[#0077BE] p-4 sm:p-5 text-white shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                Customer Portal
              </p>
              <p className="mt-1 truncate text-base font-bold text-white">
                {displayName}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-white/15 px-3 py-2 backdrop-blur-xs">
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-wider text-white/75">
                    Suite ID
                  </span>
                  <span className="tabular-nums text-sm font-bold text-white">
                    {displaySuite}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopySuite}
                  aria-label="Copy Suite ID"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-[#070a0f] transition-colors hover:bg-slate-200 cursor-pointer"
                >
                  {suiteCopied ? (
                    <>
                      <Check className="h-3 w-3 text-[#E01A35]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Desktop Sidebar Menu */}
            <nav className="hidden lg:flex lg:flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-[#f0f0f0] font-semibold text-[#070a0f]"
                        : "font-medium text-slate-600 hover:bg-slate-50 hover:text-[#070a0f]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#070a0f]" : ""}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 lg:col-span-9">{children}</main>
        </div>
      </div>

      {/* Mobile Floating Bottom Navigation Bar */}
      <nav
        aria-label="Customer Portal Navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-50 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-1.5 shadow-xl"
      >
        <div className="grid grid-cols-6 gap-1">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 px-1 text-[10px] transition-colors ${
                  active
                    ? "bg-[#f0f0f0] font-semibold text-[#070a0f]"
                    : "font-medium text-slate-500 hover:text-[#070a0f]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate max-w-full leading-none">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
