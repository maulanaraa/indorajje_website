import Link from "next/link";
import { IndoRaajjeLogo } from "@/components/IndoRaajjeLogo";
import { COMPANY_LINKS, SERVICES } from "@/data/indoraajjeData";
import ScrollReveal from "@/components/ScrollReveal";

export default function Footer({
  hidePortalLinks = false,
  variant = "default",
  logoVariant = "default",
}: {
  hidePortalLinks?: boolean;
  variant?: "default" | "light";
  logoVariant?: "default" | "opsi1";
} = {}) {
  const isLight = variant === "light";

  return (
    <footer
      className={
        isLight
          ? "relative w-full bg-white border-t border-slate-200 text-[#070a0f] pt-16 md:pt-20 pb-10 overflow-hidden"
          : "relative w-full bg-dark-step-5 text-[#f9f9ff] pt-16 md:pt-20 pb-10 overflow-hidden"
      }
    >
      <ScrollReveal className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16">
          {/* Left Column: Brand & Credentials */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Link href="/" className="w-fit transition-opacity hover:opacity-85">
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
                      className={`text-base font-extrabold tracking-tight ${
                        isLight ? "text-[#0068A8]" : "text-white"
                      }`}
                    >
                      INDORAAJJE
                    </span>
                    <span
                      className={`-mt-0.5 text-[10px] font-bold tracking-[0.22em] ${
                        isLight ? "text-[#E01A35]" : "text-white"
                      }`}
                    >
                      EXPRESS
                    </span>
                  </span>
                </span>
              ) : (
                <IndoRaajjeLogo dark={isLight} />
              )}
            </Link>

            <div className={`text-sm space-y-1 ${isLight ? "text-slate-600" : "text-[#f9f9ff]/65"}`}>
              <p>Indonesia Personal Shopper &amp; Air Freight</p>
              <p>Warehouse Suite &amp; Package Consolidation</p>
              <p>Worldwide On-Demand &amp; Scheduled Delivery</p>
            </div>

            <div className="flex flex-col gap-1.5 text-sm font-medium pt-2">
              <a
                href="https://wa.me/6281110008637"
                target="_blank"
                rel="noopener noreferrer"
                className={
                  isLight
                    ? "text-slate-700 underline underline-offset-4 hover:text-[#0068A8] transition-all duration-300 w-fit"
                    : "text-[#f9f9ff]/60 underline underline-offset-4 hover:text-[var(--brand-accent)] hover:opacity-100 transition-all duration-300 w-fit"
                }
              >
                +62 811-1000-8637
              </a>
              <a
                href="mailto:ekspress.logistik@indoraajje.id"
                className={
                  isLight
                    ? "text-slate-700 underline underline-offset-4 hover:text-[#0068A8] transition-all duration-300 w-fit"
                    : "text-[#f9f9ff]/60 underline underline-offset-4 hover:text-[var(--brand-accent)] hover:opacity-100 transition-all duration-300 w-fit"
                }
              >
                ekspress.logistik@indoraajje.id
              </a>
              <span className={`text-xs pt-0.5 ${isLight ? "text-slate-500" : "text-[#f9f9ff]/55"}`}>
                Tangerang, Indonesia
              </span>
            </div>
          </div>

          {/* Right 3 Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* SERVICES */}
            <div className="flex flex-col gap-4">
              <span
                className={`text-xs uppercase tracking-widest font-semibold ${
                  isLight ? "text-[#0068A8]" : "text-white/45"
                }`}
              >
                SERVICES
              </span>
              <ul
                className={`flex flex-col gap-2.5 text-base leading-[140%] ${
                  isLight ? "text-slate-700" : "text-[#f9f9ff]"
                }`}
              >
                {SERVICES.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={service.slug}
                      className={
                        isLight
                          ? "hover:text-[#0068A8] transition-all duration-300"
                          : "hover:text-[var(--brand-accent)] transition-all duration-300"
                      }
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* COMPANY */}
            <div className="flex flex-col gap-4">
              <span
                className={`text-xs uppercase tracking-widest font-semibold ${
                  isLight ? "text-[#0068A8]" : "text-white/45"
                }`}
              >
                COMPANY
              </span>
              <ul
                className={`flex flex-col gap-2.5 text-base leading-[140%] ${
                  isLight ? "text-slate-700" : "text-[#f9f9ff]"
                }`}
              >
                {COMPANY_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={
                        isLight
                          ? "hover:text-[#0068A8] transition-all duration-300"
                          : "hover:text-[var(--brand-accent)] transition-all duration-300"
                      }
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* SUPPORT & CONNECT */}
            <div className="flex flex-col gap-4">
              <span
                className={`text-xs uppercase tracking-widest font-semibold ${
                  isLight ? "text-[#0068A8]" : "text-white/45"
                }`}
              >
                CONNECT
              </span>
              <ul
                className={`flex flex-col gap-2.5 text-base leading-[140%] ${
                  isLight ? "text-slate-700" : "text-[#f9f9ff]"
                }`}
              >
                <li>
                  <a
                    href="https://wa.me/6281110008637"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      isLight
                        ? "hover:text-[#0068A8] transition-all duration-300"
                        : "hover:text-[var(--brand-accent)] transition-all duration-300"
                    }
                  >
                    WhatsApp
                  </a>
                </li>
                {!hidePortalLinks && (
                  <>
                    <li>
                      <Link
                        href="/dashboard"
                        className={
                          isLight
                            ? "hover:text-[#0068A8] transition-all duration-300"
                            : "hover:text-[var(--brand-accent)] transition-all duration-300"
                        }
                      >
                        Customer Portal
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/login"
                        className={
                          isLight
                            ? "hover:text-[#0068A8] transition-all duration-300"
                            : "hover:text-[var(--brand-accent)] transition-all duration-300"
                        }
                      >
                        Login / Sign Up
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div
          className={`pt-8 border-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm uppercase tracking-wider ${
            isLight ? "border-slate-200" : "border-white/10"
          }`}
        >
          <p className={isLight ? "text-slate-500" : "text-[#f9f9ff]/60"}>&copy; 2026 INDORAAJJE.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/policy/terms-conditions-of-service"
              className={
                isLight
                  ? "text-slate-500 hover:text-[#0068A8] transition-all duration-300"
                  : "text-[#f9f9ff]/60 hover:text-[var(--brand-accent)] transition-all duration-300"
              }
            >
              TERMS
            </Link>
            <Link
              href="/policy/privacy-policy"
              className={
                isLight
                  ? "text-slate-500 hover:text-[#0068A8] transition-all duration-300"
                  : "text-[#f9f9ff]/60 hover:text-[var(--brand-accent)] transition-all duration-300"
              }
            >
              PRIVACY
            </Link>
            <Link
              href="/policy/cookies-policy"
              className={
                isLight
                  ? "text-slate-500 hover:text-[#0068A8] transition-all duration-300"
                  : "text-[#f9f9ff]/60 hover:text-[var(--brand-accent)] transition-all duration-300"
              }
            >
              COOKIES
            </Link>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
}
