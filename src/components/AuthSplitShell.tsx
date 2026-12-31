"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import { IndoRaajjeLogo } from "@/components/IndoRaajjeLogo";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  bottomPrompt: string;
  bottomLinkLabel: string;
  bottomLinkHref: string;
  accent?: "blue" | "red";
  badgeLabel?: string;
  panelHeadline?: string;
  panelSubtext?: string;
  panelHighlights?: string[];
  showSocialOptions?: boolean;
  showInnerLogo?: boolean;
  children: ReactNode;
}

export function AuthSplitShell({
  title,
  subtitle,
  imageSrc,
  imageAlt,
  bottomPrompt,
  bottomLinkLabel,
  bottomLinkHref,
  accent = "blue",
  badgeLabel,
  panelHeadline,
  panelSubtext,
  panelHighlights,
  showSocialOptions = true,
  showInnerLogo = true,
  children,
}: AuthSplitShellProps) {
  const isRed = accent === "red";

  const outerBg = isRed ? "bg-[#faf5f6]" : "bg-[#f4f7fb]";
  const badgeStyle = isRed
    ? "bg-red-50 text-[#E01A35] border-red-200/80"
    : "bg-blue-50 text-[#0068A8] border-blue-200/80";
  const panelGradient = isRed
    ? "bg-gradient-to-br from-[#7F1D1D] via-[#B91C1C] to-[#E01A35]"
    : "bg-gradient-to-br from-[#003D66] via-[#00558B] to-[#0077BE]";
  const linkHover = isRed ? "hover:text-[#E01A35]" : "hover:text-[#0068A8]";

  const defaultBadge = isRed ? "Staff & Operations" : "Customer Portal";
  const defaultHeadline = isRed
    ? "Warehouse & Operations Control."
    : "Shop Indonesia, Delivered Worldwide.";
  const defaultSubtext = isRed
    ? "Manage incoming packages, assisted shopping quotes, consolidation, and freight billing in one workspace."
    : "Your personal IndoRaajje Express Suite ID for seamless shopping, consolidation, and air freight from Indonesia.";
  const defaultHighlights = isRed
    ? [
        "Real-time package intake & rack assignment",
        "Assisted shopping quotes & invoice verification",
        "Consolidated shipments & live tracking updates",
      ]
    : [
        "Free IndoRaajje Suite ID & warehouse receiving",
        "Assisted shopping & multi-package consolidation",
        "Live tracking from Tangerang Hub to destination",
      ];

  const highlights = panelHighlights && panelHighlights.length > 0 ? panelHighlights : defaultHighlights;

  return (
    <>
      <Navbar />
      <div
        data-theme="light"
        className={`min-h-screen flex items-center justify-center ${outerBg} px-4 pt-[96px] pb-10 sm:px-6 text-[#0f172a]`}
      >
        <div className="w-full max-w-[1120px] rounded-3xl border border-slate-200/80 bg-white p-3 sm:p-4 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.18)] grid lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Form Column */}
          <div className="lg:col-span-6 flex flex-col justify-between px-4 py-6 sm:px-10 sm:py-9">
            <div>
              {showInnerLogo && (
                <div className="mb-7 flex items-center justify-between">
                  <Link href="/" aria-label="IndoRaajje Home">
                    <IndoRaajjeLogo dark />
                  </Link>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${badgeStyle}`}
                  >
                    {isRed && <ShieldCheck className="h-3.5 w-3.5" />}
                    {badgeLabel || defaultBadge}
                  </span>
                </div>
              )}

              <div className="mb-7">
                <h1 className="text-2xl sm:text-[32px] font-bold leading-tight tracking-[-0.03em] text-slate-900">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  {subtitle}
                </p>
              </div>

              {children}

              {showSocialOptions && (
                <div className="mt-6 space-y-4">
                  <div className="relative flex items-center justify-center">
                    <span className="h-px w-full bg-slate-200" />
                    <span className="bg-white px-3 text-xs font-medium uppercase tracking-wider text-slate-400">
                      Or
                    </span>
                    <span className="h-px w-full bg-slate-200" />
                  </div>
                  <div className="flex justify-center">
                    <GoogleSignInButton />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
              <span>{bottomPrompt} </span>
              <Link
                href={bottomLinkHref}
                className={`font-semibold text-slate-900 underline underline-offset-4 transition-colors ${linkHover}`}
              >
                {bottomLinkLabel}
              </Link>
            </div>
          </div>

          {/* Right Branded Visual Panel */}
          <div
            className={`hidden lg:flex lg:col-span-6 relative flex-col justify-between overflow-hidden rounded-2xl p-8 xl:p-10 text-white ${panelGradient}`}
          >
            {/* Subtle background operational photo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
            />
            {/* Geometric arc accents inspired by Osiro reference */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full border-[36px] border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            />

            <div className="relative z-10 max-w-md space-y-3">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/95 backdrop-blur-xs">
                IndoRaajje Express
              </span>
              <h2 className="text-3xl xl:text-[34px] font-bold leading-[1.15] tracking-[-0.02em] text-white">
                {panelHeadline || defaultHeadline}
              </h2>
              <p className="text-sm leading-relaxed text-white/80">
                {panelSubtext || defaultSubtext}
              </p>
            </div>

            {/* Frosted glass summary card */}
            <div className="relative z-10 mt-8 rounded-2xl border border-white/20 bg-white/12 p-5 backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-3">
                {isRed ? "Admin Capabilities" : "Included With Your Suite"}
              </p>
              <ul className="space-y-2.5">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/95">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-white" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
