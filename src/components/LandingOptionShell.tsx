"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export interface MarketplaceItem {
  name: string;
  logo: string;
  url: string;
  isWordmark?: boolean;
  compact?: boolean;
}

export const OFFICIAL_MARKETPLACES: MarketplaceItem[] = [
  { name: "Shopee", logo: "/logos/shopee.svg", url: "https://shopee.co.id/", isWordmark: false },
  { name: "Tokopedia", logo: "/logos/tokopedia.png", url: "https://www.tokopedia.com", isWordmark: false },
  { name: "Lazada", logo: "/logos/lazada.png", url: "https://www.lazada.co.id/", isWordmark: false },
  { name: "TikTok Shop", logo: "/logos/tiktok.svg", url: "https://www.tiktok.com/shop", isWordmark: false },
  { name: "Blibli", logo: "/logos/blibli.png", url: "https://www.blibli.com/", isWordmark: false },
  { name: "Bukalapak", logo: "/logos/bukalapak.png", url: "https://www.bukalapak.com/", isWordmark: false },
  { name: "ZALORA", logo: "/logos/zalora.svg", url: "https://zalora.co.id", isWordmark: true, compact: true },
  { name: "OLX", logo: "/logos/olx.svg", url: "https://www.olx.co.id", isWordmark: true },
  { name: "UNIQLO", logo: "/logos/uniqlo.svg", url: "https://www.uniqlo.com/id/", isWordmark: true },
  { name: "H&M", logo: "/logos/hm.svg", url: "https://id.hm.com/", isWordmark: true },
  { name: "ZARA", logo: "/logos/zara.svg", url: "https://www.zara.com/id/", isWordmark: true, compact: true },
  { name: "MATAHARI", logo: "/logos/matahari.svg", url: "https://www.matahari.com/", isWordmark: true, compact: true },
  { name: "SOCIOLLA", logo: "/logos/sociolla.svg", url: "https://www.sociolla.com/", isWordmark: true, compact: true },
  { name: "IKEA", logo: "/logos/ikea.svg", url: "https://www.ikea.co.id/in", isWordmark: true },
  { name: "MONOTARO", logo: "/logos/monotaro.svg", url: "https://www.monotaro.id/", isWordmark: true },
  { name: "Marks & Spencer", logo: "/logos/marksandspencer.svg", url: "https://www.marksandspencer.com/my/l/women/", isWordmark: true },
];

export function LandingOptionHeader({ activeOption }: { activeOption: "opsi-1" | "opsi-2" }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      {/* Option Switcher Strip */}
      <div className="bg-[#0068A8] text-white text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          Client Preview:{" "}
          <strong>
            {activeOption === "opsi-1"
              ? "Opsi 1 — DHL Express Style"
              : "Opsi 2 — Goorita Send Style"}
          </strong>
        </span>
        <div className="flex items-center gap-1.5">
          <Link href="/" className="rounded px-2.5 py-0.5 bg-white/15 hover:bg-white/25">
            Original
          </Link>
          <Link
            href="/opsi-1"
            className={`rounded px-2.5 py-0.5 ${
              activeOption === "opsi-1" ? "bg-[#E01A35] font-semibold" : "bg-white/15 hover:bg-white/25"
            }`}
          >
            Opsi 1
          </Link>
          <Link
            href="/opsi-2"
            className={`rounded px-2.5 py-0.5 ${
              activeOption === "opsi-2" ? "bg-[#E01A35] font-semibold" : "bg-white/15 hover:bg-white/25"
            }`}
          >
            Opsi 2
          </Link>
        </div>
      </div>

      {/* Main Light Brand Navbar */}
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-6 md:px-12">
        <Link href={`/${activeOption}`} className="inline-flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/indoraajje-express-logo.jpg"
            alt="IndoRaajje Express"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
          />
          <span className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-[#0068A8]">
              INDORAAJJE
            </span>
            <span className="mt-0.5 text-[10px] font-bold tracking-[0.22em] text-[#E01A35]">
              EXPRESS
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-700 md:flex">
          <Link
            href={activeOption === "opsi-1" ? "#services" : "/#services"}
            className="hover:text-[#0068A8]"
          >
            Service
          </Link>
          <Link href="/rates" className="hover:text-[#0068A8]">
            Check Rates
          </Link>
          <Link href="/track" className="hover:text-[#0068A8]">
            Track Shipment
          </Link>
          <Link href="/about" className="hover:text-[#0068A8]">
            About
          </Link>
          <Link href="/faq" className="hover:text-[#0068A8]">
            FAQ
          </Link>
          <Link href="/contact" className="hover:text-[#0068A8]">
            Contact
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className="button-brand-outline-blue px-4 py-2 text-xs font-semibold"
          >
            <span>Login</span>
          </Link>
          <Link
            href="/register"
            className="button-brand-red px-4 py-2 text-xs font-semibold"
          >
            <span>Sign Up</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle navigation"
          className="rounded-full p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 space-y-3 md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <Link
              href={activeOption === "opsi-1" ? "#services" : "/#services"}
              onClick={() => setMobileOpen(false)}
            >
              Service
            </Link>
            <Link href="/rates" onClick={() => setMobileOpen(false)}>
              Check Rates
            </Link>
            <Link href="/track" onClick={() => setMobileOpen(false)}>
              Track Shipment
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)}>
              About
            </Link>
            <Link href="/faq" onClick={() => setMobileOpen(false)}>
              FAQ
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)}>
              Contact
            </Link>
          </div>
          <div className="flex gap-2 pt-2 border-t border-slate-100">
            <Link
              href="/login"
              className="flex-1 rounded-full border border-[#0068A8] py-2 text-center text-xs font-semibold text-[#0068A8]"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="flex-1 rounded-full bg-[#E01A35] py-2 text-center text-xs font-semibold text-white"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function LandingOptionFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-700">
      <div className="mx-auto max-w-[1320px] px-6 py-12 md:px-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/indoraajje-express-logo.jpg"
                alt="IndoRaajje Express"
                width={36}
                height={36}
                className="h-9 w-9 rounded-full object-cover"
              />
              <p className="text-base font-extrabold text-[#0068A8]">
                INDORAAJJE <span className="text-[#E01A35]">EXPRESS</span>
              </p>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              Redbox Indonesia, Bizpoint Citra Raya, Blok H72, Sukamulya, Kec.Cikupa, Tangerang,
              Banten 15710.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8]">Quick Links</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/rates" className="hover:text-[#E01A35]">
                  Check Shipping Rates
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#E01A35]">
                  Track Shipment
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#E01A35]">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8]">Customer</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/login" className="hover:text-[#E01A35]">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#E01A35]">
                  Create Free Suite ID
                </Link>
              </li>
              <li>
                <Link href="/dashboard/assisted-shopping" className="hover:text-[#E01A35]">
                  Assisted Shopping
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0068A8]">Support</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>Hotline / WA: +62 811-1000-8637</li>
              <li>Email: ekspress.logistik@indoraajje.id</li>
              <li>Mon–Fri 09:00–16:00 · Sat 09:00–13:00 WIB</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} IndoRaajje Express. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
