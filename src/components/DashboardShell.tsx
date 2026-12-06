"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  ArrowUpRight,
  Boxes,
  FileUp,
  LayoutDashboard,
  LogOut,
  PlaneTakeoff,
  ReceiptText,
  ShoppingBag,
  UserCheck,
} from "lucide-react";

const MENU_ITEMS = [
  { href: "/dashboard", label: "Overview & Suite", icon: LayoutDashboard },
  { href: "/dashboard/assisted-shopping", label: "Assisted Shopping", icon: ShoppingBag },
  { href: "/dashboard/self-shopping", label: "Self-Shopping", icon: FileUp },
  { href: "/dashboard/warehouse", label: "Warehouse & Ship", icon: Boxes },
  { href: "/dashboard/shipments", label: "Shipment History", icon: PlaneTakeoff },
  { href: "/dashboard/invoices", label: "Invoices & Billing", icon: ReceiptText },
  { href: "/dashboard/account", label: "Account Information", icon: UserCheck },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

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
      .catch(() => {
        clearStoredAuth();
        router.replace("/login");
      });
  }, [router]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f9f9ff] text-xs font-medium text-slate-500">
        Verifying session...
      </div>
    );
  }

  const displayName = user?.name || DEMO_CUSTOMER.name;
  const displaySuite = user?.suiteNo || DEMO_CUSTOMER.suiteId;

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[var(--dark-main)]">
      {/* Dark var(--dark-main) Header Bar matching Landing Page */}
      <header className="bg-[var(--dark-main)] text-[#f9f9ff]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="inline-flex items-center transition-opacity hover:opacity-85">
              <IndoRaajjeLogo />
            </Link>
            <nav className="hidden items-center gap-4 text-xs font-medium text-[#f9f9ff]/70 sm:flex">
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

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-[11px] uppercase tracking-wider text-[#f9f9ff]/55">
                Customer Portal
              </p>
              <p className="text-sm font-semibold text-[#f9f9ff]">{displayName}</p>
            </div>
            <div className="rounded-full border border-[var(--brand-accent)]/40 bg-[var(--brand-accent)]/15 px-4 py-1.5 text-right">
              <span className="text-[11px] font-medium text-[#f9f9ff]/75">Suite ID: </span>
              <span className="tabular-nums text-xs font-bold text-[var(--brand-accent)]">
                {displaySuite}
              </span>
            </div>
            {user && (
              <button
                type="button"
                onClick={async () => {
                  await logoutSession();
                  setUser(null);
                  router.push("/login");
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-[#f9f9ff]/80 hover:border-red-400/60 hover:text-red-300 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-[#f9f9ff]/80 hover:border-white/35 hover:text-white transition-colors"
            >
              Website <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm lg:flex-col">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--dark-main)] text-[#f9f9ff]"
                        : "text-slate-600 hover:bg-slate-100 hover:text-[var(--dark-main)]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[var(--brand-accent)]" : ""}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 lg:col-span-9">{children}</main>
        </div>
      </div>
    </div>
  );
}
