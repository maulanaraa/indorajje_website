"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, User } from "lucide-react";
import { IndoRaajjeLogo } from "@/components/IndoRaajjeLogo";
import { COMPANY_LINKS, SERVICES } from "@/data/indoraajjeData";
import { getStoredAuth, logoutSession } from "@/lib/api-client";

const NAV_LINKS = [
  { label: "Rates", href: "/rates" },
  { label: "Track", href: "/track" },
  { label: "FAQ", href: "/faq" },
];

const NAVBAR_SERVICES = SERVICES.filter(
  (s) => s.id !== "real-time-tracking"
).map((s) => ({
  ...s,
  href: `/#${s.id}`,
}));

export default function Navbar({ logoVariant = "opsi1" }: { logoVariant?: "default" | "opsi1" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const [isOverLight, setIsOverLight] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleNavbarLogout() {
    await logoutSession();
    setAccountMenuOpen(false);
    setMobileOpen(false);
    window.dispatchEvent(new Event("storage"));
    router.push("/");
    router.refresh();
  }

  const isCustomerLoggedIn = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("storage", onStoreChange);
      window.addEventListener("focus", onStoreChange);
      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener("focus", onStoreChange);
      };
    },
    () => {
      const { accessToken, user } = getStoredAuth();
      return Boolean(
        accessToken && user && (user.role === "CUSTOMER" || user.role === "SUPER_ADMIN")
      );
    },
    () => false
  );

  const lastScrollY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const hideNavbar =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard");

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);

      if (y > 100 && y > lastScrollY.current + 6) {
        setIsHidden(true);
      } else if (y < lastScrollY.current - 6 || y <= 100) {
        setIsHidden(false);
      }
      lastScrollY.current = y;

      const lightSections = document.querySelectorAll('[data-theme="light"]');
      const triggerY = 44;
      let overLight = false;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          overLight = true;
        }
      });
      setIsOverLight(overLight);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setServicesOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!servicesOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [servicesOpen]);

  const openServices = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };

  const scheduleCloseServices = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setServicesOpen(false), 140);
  };

  if (hideNavbar) {
    return null;
  }

  const lightMode = isOverLight && !mobileOpen;
  const headerHidden = isHidden && !mobileOpen && !servicesOpen;

  return (
    <>
      <header
        ref={headerRef}
        onBlur={(e) => {
          if (
            servicesOpen &&
            headerRef.current &&
            !headerRef.current.contains(e.relatedTarget as Node)
          ) {
            setServicesOpen(false);
          }
        }}
        data-scroll-hidden={headerHidden ? "true" : "false"}
        className={`fixed inset-x-0 top-0 z-[70] h-[88px] transition-transform duration-500 ease-in-out ${
          headerHidden ? "-translate-y-[110%] pointer-events-none" : "translate-y-0"
        }`}
      >
        {/* Subtle Plasma-style backdrop fade when scrolled */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            isScrolled && !mobileOpen ? "opacity-100" : "opacity-0"
          } ${
            lightMode
              ? "bg-[#f0f0f0]/80 backdrop-blur-md border-b border-black/[0.06]"
              : "bg-[var(--dark-main)]/75 backdrop-blur-md border-b border-white/[0.06]"
          }`}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto h-full px-6 md:px-12 flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link
            href="/"
            onClick={() => {
              setMobileOpen(false);
              setServicesOpen(false);
            }}
            className="inline-flex items-center transition-opacity hover:opacity-85 shrink-0"
            aria-label="IndoRaajje Home"
          >
            {logoVariant === "opsi1" ? (
              <span className="inline-flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/indoraajje-express-logo.jpg"
                  alt="IndoRaajje Express"
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full object-cover"
                />
                <span className="flex flex-col leading-[0.95]">
                  <span
                    className={`text-base font-extrabold tracking-tight transition-colors ${
                      lightMode ? "text-[#0068A8]" : "text-white"
                    }`}
                  >
                    INDORAAJJE
                  </span>
                  <span
                    className={`-mt-0.5 text-[10px] font-bold tracking-[0.22em] transition-colors ${
                      lightMode ? "text-[#E01A35]" : "text-white"
                    }`}
                  >
                    EXPRESS
                  </span>
                </span>
              </span>
            ) : (
              <IndoRaajjeLogo dark={lightMode} />
            )}
          </Link>

          {/* Center: Desktop Nav Links (Plasma-style pill hover) */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1"
          >
            <div
              className="relative"
              onMouseEnter={openServices}
              onMouseLeave={scheduleCloseServices}
            >
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-controls="services-mega-menu"
                onClick={() => setServicesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium tracking-[-0.02em] transition-colors duration-200 cursor-pointer ${
                  lightMode
                    ? "text-[var(--dark-main)]/80 hover:text-[var(--dark-main)] hover:bg-black/[0.05]"
                    : "text-[#f9f9ff]/80 hover:text-[#f9f9ff] hover:bg-white/[0.08]"
                } ${
                  servicesOpen
                    ? lightMode
                      ? "!text-[var(--dark-main)] bg-black/[0.06]"
                      : "!text-[#f9f9ff] bg-white/[0.1]"
                    : ""
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    servicesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-2 text-sm font-medium tracking-[-0.02em] transition-colors duration-200 ${
                    lightMode
                      ? "text-[var(--dark-main)]/80 hover:text-[var(--dark-main)] hover:bg-black/[0.05]"
                      : "text-[#f9f9ff]/80 hover:text-[#f9f9ff] hover:bg-white/[0.08]"
                  } ${
                    isActive
                      ? lightMode
                        ? "!text-[var(--dark-main)] bg-black/[0.06]"
                        : "!text-[#f9f9ff] bg-white/[0.1]"
                      : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Single Pill CTA (Login) + Mobile 2-line Hamburger */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isCustomerLoggedIn ? (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  aria-label="Customer Account"
                  aria-expanded={accountMenuOpen}
                  title="Account Menu"
                  onClick={() => {
                    setMobileOpen(false);
                    setServicesOpen(false);
                    setAccountMenuOpen((prev) => !prev);
                  }}
                  className="button-primary inline-flex items-center justify-center rounded-full w-10 h-10 lg:w-9 lg:h-9 p-0 leading-none active:scale-[0.98] cursor-pointer"
                >
                  <span className="flex items-center justify-center">
                    <User className="h-[17px] w-[17px] block -translate-y-[0.5px]" />
                  </span>
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2.5 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50 text-slate-800">
                    <Link
                      href="/dashboard"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0068A8] transition-colors"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5" />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleNavbarLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-[#E01A35] transition-colors cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => {
                    setMobileOpen(false);
                    setServicesOpen(false);
                  }}
                  className={`inline-flex items-center justify-center rounded-full border px-4 min-h-[34px] text-sm font-medium tracking-[-0.02em] transition-colors active:scale-[0.98] ${
                    lightMode
                      ? "border-black/15 text-[var(--dark-main)] hover:bg-black/[0.04]"
                      : "border-white/25 text-[#f9f9ff] hover:bg-white/[0.1]"
                  }`}
                >
                  <span>Login</span>
                </Link>
                <Link
                  href="/register"
                  onClick={() => {
                    setMobileOpen(false);
                    setServicesOpen(false);
                  }}
                  className="button-primary inline-flex items-center justify-center rounded-full px-5 min-h-[34px] text-sm font-medium tracking-[-0.02em] active:scale-[0.98]"
                >
                  <span>Sign Up</span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="main-nav-overlay"
              aria-haspopup="dialog"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={`lg:hidden w-10 h-10 rounded-full flex flex-col items-center justify-center gap-[5px] transition-colors duration-200 cursor-pointer ${
                lightMode
                  ? "text-[var(--dark-main)] hover:bg-black/[0.05]"
                  : "text-[#f9f9ff] hover:bg-white/[0.08]"
              }`}
            >
              <span
                className={`block w-5 h-[1.5px] bg-current transition-all duration-300 origin-center ${
                  mobileOpen ? "translate-y-[3.25px] rotate-45" : ""
                }`}
              />
              <span
                className={`block w-5 h-[1.5px] bg-current transition-all duration-300 origin-center ${
                  mobileOpen ? "-translate-y-[3.25px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Desktop Centered 2-Column Mega-Menu (Services) */}
        <div
          id="services-mega-menu"
          onMouseEnter={openServices}
          onMouseLeave={scheduleCloseServices}
          className={`hidden lg:block fixed inset-x-0 top-[82px] px-6 transition-all duration-250 ${
            servicesOpen
              ? "opacity-100 translate-y-0 pointer-events-auto visible"
              : "opacity-0 -translate-y-2 pointer-events-none invisible"
          }`}
        >
          <div className="max-w-[760px] mx-auto rounded-2xl overflow-hidden shadow-2xl border border-black/10 grid grid-cols-12 bg-[#f9f9ff]">
            {/* Left Featured Card */}
            <div className="col-span-5 bg-[var(--dark-main)] text-[#f9f9ff] p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--brand-accent)] mb-3">
                  Indonesia Hub
                </span>
                <h3 className="text-2xl font-medium leading-[115%] tracking-[-0.02em] mb-2.5">
                  Shop &amp; ship without borders.
                </h3>
                <p className="text-xs leading-relaxed text-[#f9f9ff]/70">
                  Dedicated warehouse suite, assisted shopping, consolidation, and
                  worldwide air freight.
                </p>
              </div>
              <Link
                href="/rates"
                onClick={() => setServicesOpen(false)}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#f9f9ff] text-[var(--dark-main)] hover:bg-[var(--brand-accent)] hover:text-[#f9f9ff] px-4 py-2 text-xs font-medium transition-colors w-fit"
              >
                <span>Check Shipping Rates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Right Services List */}
            <div className="col-span-7 p-4 flex flex-col justify-between bg-[#f9f9ff] text-[var(--dark-main)]">
              <div className="space-y-0.5">
                {NAVBAR_SERVICES.map((service) => (
                  <Link
                    key={service.id}
                    href={service.href}
                    onClick={() => setServicesOpen(false)}
                    className="group flex items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 hover:bg-black/[0.04] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--dark-main)] group-hover:text-[var(--brand-accent-dark)] transition-colors">
                        {service.title}
                      </p>
                      <p className="text-xs text-[var(--dark-main)]/60 line-clamp-1 mt-0.5">
                        {service.shortDesc}
                      </p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 mt-1 shrink-0 text-[var(--dark-main)]/35 group-hover:text-[var(--brand-accent-dark)] transition-colors" />
                  </Link>
                ))}
              </div>

              <div className="mt-3 pt-3 px-3.5 border-t border-black/[0.08] flex items-center justify-between text-xs">
                <span className="text-[var(--dark-main)]/60">
                  Need a custom cargo quote?
                </span>
                <a
                  href="https://wa.me/6281110008637"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setServicesOpen(false)}
                  className="inline-flex items-center gap-1 font-medium text-[var(--dark-main)] hover:text-[var(--brand-accent-dark)] transition-colors"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Drawer */}
      <div
        id="main-nav-overlay"
        aria-hidden={!mobileOpen}
        className={`lg:hidden fixed inset-0 z-[60] bg-[var(--dark-main)] text-[#f9f9ff] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen
            ? "opacity-100 pointer-events-auto translate-y-0 visible"
            : "opacity-0 pointer-events-none -translate-y-4 invisible"
        }`}
      >
        <div className="h-full max-w-[1440px] mx-auto px-6 pt-24 pb-8 flex flex-col justify-between overflow-y-auto">
          <div className="grid grid-cols-1 gap-8 py-4">
            <div className="flex flex-col gap-3">
              <span className="text-xs uppercase tracking-wider text-white/50 font-medium">
                Navigation
              </span>
              <nav className="flex flex-col gap-2.5">
                {COMPANY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-2xl font-medium tracking-tight text-[#f9f9ff] hover:text-[var(--brand-accent)] transition-colors w-fit"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs uppercase tracking-wider text-white/50 font-medium">
                Services
              </span>
              <nav className="flex flex-col gap-2.5">
                {NAVBAR_SERVICES.map((service) => (
                  <Link
                    key={service.id}
                    href={service.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-lg font-medium text-[#f9f9ff]/85 hover:text-[var(--brand-accent)] transition-colors w-fit"
                  >
                    {service.title}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://wa.me/6281110008637"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="button-primary rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] inline-flex items-center justify-center px-6 py-3 text-sm font-medium"
              >
                <span>Request a Quote</span>
              </a>
              {isCustomerLoggedIn ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-5 py-3 text-sm font-medium"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleNavbarLogout}
                    className="inline-flex items-center justify-center gap-2 rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-5 py-3 text-sm font-medium cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-5 py-3 text-sm font-medium"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="button-primary inline-flex items-center justify-center rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] px-5 py-3 text-sm font-medium"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-white/15 flex items-center gap-6 text-xs uppercase tracking-wider text-white/60">
            <Link
              href="/policy/terms-conditions-of-service"
              onClick={() => setMobileOpen(false)}
              className="hover:text-white transition-colors"
            >
              TERMS
            </Link>
            <Link
              href="/policy/privacy-policy"
              onClick={() => setMobileOpen(false)}
              className="hover:text-white transition-colors"
            >
              PRIVACY
            </Link>
            <Link
              href="/policy/cookies-policy"
              onClick={() => setMobileOpen(false)}
              className="hover:text-white transition-colors"
            >
              COOKIES
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
