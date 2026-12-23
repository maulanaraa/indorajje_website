import Link from "next/link";
import {
  UserPlus,
  ShoppingBag,
  PackageCheck,
  Layers,
  PlaneTakeoff,
} from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  variant: "dark" | "green" | "white";
  icon: typeof UserPlus;
}

const STEPS: HowItWorksStep[] = [
  {
    step: "Step 01",
    title: "Register & Get Your Suite ID",
    description:
      "Create your IndoRaajje account in minutes to receive a unique Suite ID and our Tangerang warehouse address.",
    ctaLabel: "Create Account",
    ctaHref: "/register",
    variant: "dark",
    icon: UserPlus,
  },
  {
    step: "Step 02",
    title: "Self-Shop or Assisted Shopping",
    description:
      "Order directly from Indonesian stores with your Suite ID, or share product links and let our team buy for you.",
    ctaLabel: "Assisted Shopping",
    ctaHref: "/dashboard/assisted-shopping",
    variant: "green",
    icon: ShoppingBag,
  },
  {
    step: "Step 03",
    title: "Warehouse Receiving & Check",
    description:
      "Packages arrive at our Tangerang hub, where we verify invoices and log actual and volumetric weights.",
    ctaLabel: "Warehouse Flow",
    ctaHref: "/dashboard/warehouse",
    variant: "white",
    icon: PackageCheck,
  },
  {
    step: "Step 04",
    title: "Consolidate & Choose Tier",
    description:
      "Ship one parcel or consolidate multiple orders. Compare Express, Regular, Priority, and Redbox in USD, IDR, and MVR.",
    ctaLabel: "Check Rates",
    ctaHref: "/rates",
    variant: "dark",
    icon: Layers,
  },
  {
    step: "Step 05",
    title: "Air Freight & Live Tracking",
    description:
      "Track every checkpoint from Indonesia departure and customs clearance right to your doorstep.",
    ctaLabel: "Track Shipment",
    ctaHref: "/track",
    variant: "green",
    icon: PlaneTakeoff,
  },
];

export default function HowItWorksSection({
  opsi3Colors = false,
  hideCardButtons = false,
  headingClassName,
}: {
  opsi3Colors?: boolean;
  hideCardButtons?: boolean;
  headingClassName?: string;
} = {}) {
  return (
    <section
      data-theme="light"
      className="relative w-full bg-[#f0f0f0] text-[var(--dark-main)]"
    >
      {/* Top upward-protruding light tab into dark (#010205) */}
      <div className="w-full bg-[#010205] -mb-[2px] relative z-10">
        <div className="h-[38px] bg-[#f0f0f0] notch-top-light" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-16 md:pb-20">
        <ScrollReveal className="mb-10 md:mb-12">
          <span className="block text-sm md:text-base font-normal tracking-[-0.02em] text-[var(--dark-main)]/70 mb-2">
            How It Works
          </span>
          <h2
            className={
              headingClassName ??
              "text-[1.75rem] sm:text-[2.25rem] md:text-[2.625rem] font-medium leading-[112%] tracking-[-0.02em]"
            }
          >
            Shop in Indonesia,
            <br />
            Delivered Worldwide
          </h2>
        </ScrollReveal>

        {/* 5-Column Grid: All 5 Steps Visible Without Horizontal Scroll */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const frontStyles =
              item.variant === "dark"
                ? opsi3Colors
                  ? "bg-[#0068A8] text-[#f9f9ff]"
                  : "bg-[var(--dark-main)] text-[#f9f9ff]"
                : item.variant === "green"
                ? "bg-[var(--brand-accent)] text-[#f9f9ff]"
                : "bg-[#f9f9ff] text-[var(--dark-main)] border border-[var(--dark-main)]/10";

            return (
              <div
                key={item.step}
                className="h-[290px] md:h-[330px] flip-card-perspective"
              >
                <div className="flip-card-inner rounded-2xl">
                  {/* Front Face */}
                  <div
                    className={`flip-card-face rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden ${frontStyles}`}
                  >
                    <div
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-20 bg-[#f0f0f0]"
                      style={{
                        clipPath: "polygon(0 18%, 100% 0, 100% 100%, 0 82%)",
                      }}
                    />

                    <div className="flex items-center justify-between pr-3">
                      <span className="text-xs opacity-75 font-medium uppercase tracking-wider">
                        {item.step}
                      </span>
                      <Icon className="w-5 h-5 opacity-85" />
                    </div>

                    <h3 className="text-lg md:text-xl font-medium leading-[122%] tracking-[-0.02em] pr-3">
                      {item.title}
                    </h3>
                  </div>

                  {/* Back Face */}
                  <div className="flip-card-face flip-card-back rounded-2xl overflow-hidden relative bg-[var(--dark-main)] text-[#f9f9ff] p-6 flex flex-col justify-between">
                    <div
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-20 bg-[#f0f0f0] z-20"
                      style={{
                        clipPath: "polygon(0 18%, 100% 0, 100% 100%, 0 82%)",
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0a1220] via-[var(--dark-main)] to-[#3b0b0e]" />

                    <div className="relative z-10 flex items-center justify-between pr-3">
                      <span className="text-xs text-[#f9f9ff] font-semibold uppercase tracking-wider">
                        {item.step}
                      </span>
                      <Icon className="w-5 h-5 text-[#f9f9ff]" />
                    </div>

                    <div className="relative z-10 flex flex-col gap-3 pr-3">
                      <h3 className="text-base md:text-lg font-medium leading-[120%] tracking-[-0.02em]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#f9f9ff]/75 leading-relaxed">
                        {item.description}
                      </p>
                      {!hideCardButtons && (
                        <Link
                          href={item.ctaHref}
                          className="inline-flex items-center justify-center rounded-full glass-surface glass-surface-hover text-[#f9f9ff] px-4 py-2 text-xs font-medium w-fit mt-0.5"
                        >
                          {item.ctaLabel}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
