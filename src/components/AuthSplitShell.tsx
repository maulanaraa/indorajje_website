"use client";

import Link from "next/link";
import { ReactNode } from "react";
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
  showSocialOptions = true,
  showInnerLogo = false,
  children,
}: AuthSplitShellProps) {
  return (
    <>
      <Navbar />
      <div
        data-theme="light"
        className="min-h-screen flex items-stretch justify-center bg-white p-2.5 pt-[92px] text-[#111]"
      >
        {/* Left Form Column */}
        <div className="flex flex-col justify-between flex-1 lg:max-w-[50%] px-5 py-8 sm:px-10 xl:p-[60px] gap-y-12 xl:gap-y-20">
          {showInnerLogo && (
            <div className="flex justify-center items-center">
              <Link href="/" aria-label="IndoRaajje Home">
                <IndoRaajjeLogo dark />
              </Link>
            </div>
          )}

        {/* Center Form Wrapper */}
        <div className="w-full max-w-[440px] mx-auto">
          <div className="flex flex-col items-center text-center gap-y-1 mb-8">
            <h1 className="text-[36px] sm:text-[48px] font-light leading-[1.1] tracking-[-0.04em] text-[#111]">
              {title}
            </h1>
            <p className="text-sm sm:text-base font-medium leading-6 tracking-[-0.02em] text-[#111]/65">
              {subtitle}
            </p>
          </div>

          {children}

          {showSocialOptions && (
            <div className="mt-6 flex flex-col items-center gap-y-5">
              <span className="text-sm sm:text-base text-[#111]/60">Or</span>
              <GoogleSignInButton />
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="text-center text-sm sm:text-base font-semibold text-[#111]">
          <span>{bottomPrompt} </span>
          <Link
            href={bottomLinkHref}
            className="underline underline-offset-[3px] text-[#111] hover:text-[var(--brand-accent)] transition-colors duration-300"
          >
            {bottomLinkLabel}
          </Link>
        </div>
      </div>

      {/* Right Image Column (Core Solutions edge-to-edge bevel notch style, sticky on desktop) */}
      <div className="hidden lg:block flex-1 max-w-[720px] lg:sticky lg:top-[92px] lg:h-[calc(100vh-102px)] lg:self-start lg:-mr-2.5 rounded-2xl lg:rounded-r-none overflow-hidden relative bg-[var(--dark-main)]">
        {/* Left-edge beveled light notch cutout blending with white panel */}
        <div
          aria-hidden="true"
          className="absolute -left-px top-1/2 -translate-y-1/2 w-7 h-44 bg-white z-20"
          style={{
            clipPath: "polygon(0 0, 100% 18%, 100% 82%, 0 100%)",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 bg-gradient-to-t from-[var(--dark-main)]/85 via-[var(--dark-main)]/35 to-transparent text-[#f9f9ff] z-10 pointer-events-none">
          <span className="text-xs uppercase tracking-widest text-[#f9f9ff] font-semibold">
            IndoRaajje Hub
          </span>
          <p className="text-xl font-medium mt-1 capitalize">{imageAlt}</p>
        </div>
      </div>
      </div>
    </>
  );
}
