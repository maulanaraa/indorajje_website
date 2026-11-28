"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { IndoRajjeLogo } from "@/components/IndoRajjeLogo";

interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  bottomPrompt: string;
  bottomLinkLabel: string;
  bottomLinkHref: string;
  showSocialOptions?: boolean;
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
  children,
}: AuthSplitShellProps) {
  return (
    <div className="min-h-screen flex items-stretch justify-center bg-white p-2.5 text-[#111]">
      {/* Left Form Column */}
      <div className="flex flex-col justify-between flex-1 lg:max-w-[50%] px-5 py-8 sm:px-10 xl:p-[60px] gap-y-12 xl:gap-y-20">
        {/* Top Centered Logo */}
        <div className="flex justify-center items-center">
          <Link href="/" aria-label="IndoRajje Home">
            <IndoRajjeLogo dark />
          </Link>
        </div>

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
              <Link
                href="/dashboard"
                className="w-full min-h-[50px] flex items-center justify-center gap-2.5 py-3 px-4 border border-[#ededed] rounded-full bg-transparent hover:bg-[#f5f5f5] text-[#111] text-sm sm:text-[15px] font-medium transition-colors duration-300"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#EA4335" d="M12 5.04c1.9 0 3.53.65 4.85 1.9l3.6-3.6C18.27 1.3 15.4 0 12 0 7.31 0 3.26 2.69 1.28 6.6l4.2 3.26C6.47 6.89 9.01 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.85-.08-1.68-.22-2.47H12v4.68h6.44a5.51 5.51 0 0 1-2.39 3.62l3.87 3c2.26-2.09 3.57-5.17 3.57-8.83z" />
                  <path fill="#FBBC05" d="M5.48 14.14A7.18 7.18 0 0 1 5.1 12c0-.74.13-1.46.38-2.14L1.28 6.6A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4.2-3.26z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.87-3c-1.08.72-2.46 1.15-4.08 1.15-2.99 0-5.53-1.85-6.52-4.51l-4.2 3.26C3.26 21.31 7.31 24 12 24z" />
                </svg>
                <span>Sign In with Google</span>
              </Link>
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="text-center text-sm sm:text-base font-semibold text-[#111]">
          <span>{bottomPrompt} </span>
          <Link
            href={bottomLinkHref}
            className="underline underline-offset-[3px] text-[#111] hover:text-[#2cac66] transition-colors duration-300"
          >
            {bottomLinkLabel}
          </Link>
        </div>
      </div>

      {/* Right Image Column */}
      <div className="hidden lg:block flex-1 max-w-[720px] rounded-[24px] overflow-hidden relative bg-[#05051e]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={imageAlt}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05051e]/40 via-transparent to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
