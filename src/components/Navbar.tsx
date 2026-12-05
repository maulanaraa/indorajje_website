"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, User } from "lucide-react";
import { IndoRaajjeLogo } from "@/components/IndoRaajjeLogo";
import {
  COMPANY_LINKS,
  SERVICES,
} from "@/data/indoraajjeData";

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isOverLight, setIsOverLight] = useState(false);

  const hideNavbar =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard") ||
    pathname === "/login" ||
    pathname === "/register";

  useEffect(() => {
    const checkTheme = () => {
      const lightSections = document.querySelectorAll('[data-theme="light"]');
      const triggerY = 42;
      let overLight = false;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          overLight = true;
        }
      });
      setIsOverLight(overLight);
    };

    checkTheme();
    window.addEventListener("scroll", checkTheme, { passive: true });
    window.addEventListener("resize", checkTheme, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkTheme);
      window.removeEventListener("resize", checkTheme);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen]);

  if (hideNavbar) {
    return null;
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[70] py-6 pointer-events-none">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="pointer-events-auto inline-flex items-center transition-opacity hover:opacity-85"
            aria-label="IndoRaajje Home"
          >
            <IndoRaajjeLogo dark={!isOpen && isOverLight} />
          </Link>

          {/* Morphing Hamburger -> X button (.nav-menu_button) */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="main-nav-overlay"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            className="pointer-events-auto w-12 h-12 rounded-full bg-[#14142c] border border-white/15 backdrop-blur-xl flex flex-col items-center justify-center gap-[5px] text-[#f9f9ff] hover:border-white/35 transition-all duration-300 cursor-pointer"
          >
            <span
              className={`block w-5 h-[1.5px] bg-[#f9f9ff] transition-all duration-300 origin-center ${
                isOpen ? "translate-y-[6.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`block w-5 h-[1.5px] bg-[#f9f9ff] transition-all duration-200 ${
                isOpen ? "opacity-0 scale-x-0" : "opacity-100"
              }`}
            />
            <span
              className={`block w-5 h-[1.5px] bg-[#f9f9ff] transition-all duration-300 origin-center ${
                isOpen ? "-translate-y-[6.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </header>

      {/* Fullscreen Overlay Drawer */}
      <div
        id="main-nav-overlay"
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-[60] bg-[#05051e] text-[#f9f9ff] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? "opacity-100 pointer-events-auto translate-y-0 visible"
            : "opacity-0 pointer-events-none -translate-y-4 invisible"
        }`}
      >
        <div className="h-full max-w-[1440px] mx-auto px-6 md:px-12 pt-24 pb-8 flex flex-col justify-between overflow-y-auto">
          {/* 3-Column Navigation Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 py-8 my-auto">
            {/* Column 1: Company (green dot left + shift right + opacity 0.4 on hover) */}
            <div className="md:col-span-5 flex flex-col gap-4">
              <span className="text-sm uppercase tracking-wider text-white/50 font-medium">
                Company
              </span>
              <nav className="flex flex-col gap-3">
                {COMPANY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="group relative inline-flex items-center text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight text-[#f9f9ff] w-fit transition-all duration-300"
                  >
                    <span className="w-0 h-2.5 rounded-full bg-[var(--brand-accent)] opacity-0 transition-all duration-300 group-hover:w-2.5 group-hover:opacity-100 group-hover:mr-3" />
                    <span className="transition-opacity duration-300 group-hover:opacity-40">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Column 2: Services */}
            <div className="md:col-span-4 flex flex-col gap-4">
              <span className="text-sm uppercase tracking-wider text-white/50 font-medium">
                Services
              </span>
              <nav className="flex flex-col gap-3">
                {SERVICES.map((service) => (
                  <Link
                    key={service.id}
                    href={service.slug}
                    onClick={() => setIsOpen(false)}
                    className="group inline-flex items-center text-xl sm:text-2xl font-medium tracking-tight text-[#f9f9ff]/90 w-fit"
                  >
                    <span className="w-0 h-2 rounded-full bg-[var(--brand-accent)] opacity-0 transition-all duration-300 group-hover:w-2 group-hover:opacity-100 group-hover:mr-2.5" />
                    <span className="transition-opacity duration-300 group-hover:opacity-50">
                      {service.title}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Column 3: Quick actions */}
            <div className="md:col-span-3 flex flex-col gap-5">
              <span className="text-sm uppercase tracking-wider text-white/50 font-medium">
                Quick actions
              </span>
              <div className="flex flex-col gap-3">
                <Link
                  href="/track"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2 text-lg font-medium text-[#f9f9ff] hover:text-[var(--brand-accent)] transition-colors w-fit"
                >
                  Track Shipment <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/rates"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2 text-lg font-medium text-[#f9f9ff] hover:text-[var(--brand-accent)] transition-colors w-fit"
                >
                  Shipping Rates <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2 text-lg font-medium text-[#f9f9ff] hover:text-[var(--brand-accent)] transition-colors w-fit"
                >
                  Customer Portal <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2 text-lg font-medium text-[#f9f9ff] hover:text-[var(--brand-accent)] transition-colors w-fit"
                >
                  Admin Dashboard <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/contact"
                  onClick={() => setIsOpen(false)}
                  className="button-primary rounded-full bg-[var(--brand-accent)] text-[#f9f9ff] inline-flex items-center justify-center px-6 py-3 text-base font-medium"
                >
                  <span>Request a Quote</span>
                </Link>
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-6 py-3 text-base font-medium"
                >
                  <User className="w-4 h-4" />
                  <span>Login</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs uppercase tracking-wider text-white/60">
            <div className="flex items-center gap-6">
              <Link
                href="/policy/terms-conditions-of-service"
                onClick={() => setIsOpen(false)}
                className="hover:text-white transition-colors"
              >
                TERMS
              </Link>
              <Link
                href="/policy/privacy-policy"
                onClick={() => setIsOpen(false)}
                className="hover:text-white transition-colors"
              >
                PRIVACY
              </Link>
              <Link
                href="/policy/cookies-policy"
                onClick={() => setIsOpen(false)}
                className="hover:text-white transition-colors"
              >
                COOKIES
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
