import Link from "next/link";
import { IndoRaajjeLogo } from "@/components/IndoRaajjeLogo";
import { COMPANY_LINKS, SERVICES } from "@/data/indoraajjeData";
import ScrollReveal from "@/components/ScrollReveal";

export default function Footer() {
  return (
    <footer className="relative w-full bg-dark-step-5 text-[#f9f9ff] pt-16 md:pt-20 pb-10 overflow-hidden">
      <ScrollReveal className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16">
          {/* Left Column: Brand & Credentials */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Link href="/" className="w-fit transition-opacity hover:opacity-85">
              <IndoRaajjeLogo />
            </Link>

            <div className="text-sm text-[#f9f9ff]/65 space-y-1">
              <p>Indonesia Personal Shopper &amp; Air Freight</p>
              <p>Warehouse Suite &amp; Package Consolidation</p>
              <p>Worldwide On-Demand &amp; Scheduled Delivery</p>
            </div>

            <div className="flex flex-col gap-1.5 text-sm font-medium pt-2">
              <a
                href="https://wa.me/6281110003339"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f9f9ff]/60 underline underline-offset-4 hover:text-[var(--brand-accent)] hover:opacity-100 transition-all duration-300 w-fit"
              >
                +62 811 1000 3339
              </a>
              <a
                href="mailto:info@indoraajje.id"
                className="text-[#f9f9ff]/60 underline underline-offset-4 hover:text-[var(--brand-accent)] hover:opacity-100 transition-all duration-300 w-fit"
              >
                info@indoraajje.id
              </a>
              <span className="text-[#f9f9ff]/55 text-xs pt-0.5">
                Tangerang, Indonesia
              </span>
            </div>
          </div>

          {/* Right 3 Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* SERVICES */}
            <div className="flex flex-col gap-4">
              <span className="text-xs uppercase tracking-widest text-white/45 font-semibold">
                SERVICES
              </span>
              <ul className="flex flex-col gap-2.5 text-base leading-[140%] text-[#f9f9ff]">
                {SERVICES.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={service.slug}
                      className="hover:text-[var(--brand-accent)] transition-all duration-300"
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* COMPANY */}
            <div className="flex flex-col gap-4">
              <span className="text-xs uppercase tracking-widest text-white/45 font-semibold">
                COMPANY
              </span>
              <ul className="flex flex-col gap-2.5 text-base leading-[140%] text-[#f9f9ff]">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="hover:text-[var(--brand-accent)] transition-all duration-300"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* SUPPORT & CONNECT */}
            <div className="flex flex-col gap-4">
              <span className="text-xs uppercase tracking-widest text-white/45 font-semibold">
                CONNECT
              </span>
              <ul className="flex flex-col gap-2.5 text-base leading-[140%] text-[#f9f9ff]">
                <li>
                  <a
                    href="https://wa.me/6281110003339"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--brand-accent)] transition-all duration-300"
                  >
                    WhatsApp
                  </a>
                </li>
                <li>
                  <Link
                    href="/dashboard"
                    className="hover:text-[var(--brand-accent)] transition-all duration-300"
                  >
                    Customer Portal
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="hover:text-[var(--brand-accent)] transition-all duration-300"
                  >
                    Login / Sign Up
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm uppercase tracking-wider">
          <p className="text-[#f9f9ff]/60">&copy; 2026 INDORAAJJE.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/policy/terms-conditions-of-service"
              className="text-[#f9f9ff]/60 hover:text-[var(--brand-accent)] transition-all duration-300"
            >
              TERMS
            </Link>
            <Link
              href="/policy/privacy-policy"
              className="text-[#f9f9ff]/60 hover:text-[var(--brand-accent)] transition-all duration-300"
            >
              PRIVACY
            </Link>
            <Link
              href="/policy/cookies-policy"
              className="text-[#f9f9ff]/60 hover:text-[var(--brand-accent)] transition-all duration-300"
            >
              COOKIES
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
}
