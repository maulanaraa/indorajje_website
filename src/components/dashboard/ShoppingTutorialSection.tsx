"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Boxes,
  ShoppingBag,
  X,
} from "lucide-react";

type TutorialMode = "self" | "assisted";

const TUTORIAL_DATA: Record<
  TutorialMode,
  {
    title: string;
    subtitle: string;
    badge: string;
    steps: Array<{ title: string; description: string }>;
  }
> = {
  self: {
    title: "Self-Shopping Guide",
    subtitle: "Shop directly on Indonesian marketplaces using your personal Suite ID.",
    badge: "Use Your Suite Address",
    steps: [
      {
        title: "Copy your Indonesia Warehouse Address & Suite ID",
        description:
          "Use the Copy Full Address button above or copy your Suite ID from your Customer Portal card.",
      },
      {
        title: "Checkout on any Indonesian marketplace",
        description:
          "Shop on Shopee, Tokopedia, Lazada, or others and enter our Tangerang warehouse address with your Suite ID.",
      },
      {
        title: "Wait for warehouse receiving & inspection",
        description:
          "Once delivered, our team weighs, photographs, and logs your package under Warehouse & Ship.",
      },
      {
        title: "Consolidate, choose shipping tier & pay",
        description:
          "Select one or multiple packages, pick Express, Reguler, or Redbox, and upload payment proof to ship.",
      },
    ],
  },
  assisted: {
    title: "Assisted Shopping Guide",
    subtitle: "Send us product links and our team purchases and prepares them for you.",
    badge: "We Shop For You",
    steps: [
      {
        title: "Submit product links & item details",
        description:
          "Open Assisted Shopping, paste the product URL(s), and specify variant, size, or quantity.",
      },
      {
        title: "Review availability & quotation",
        description:
          "Our admin checks stock with the Indonesian seller and sends you a transparent item + fee quotation.",
      },
      {
        title: "Approve quotation & complete payment",
        description:
          "Open the request detail modal, click Approve, and upload your payment proof for admin verification.",
      },
      {
        title: "Order placed & logged to your Suite",
        description:
          "We purchase the items for you. Once they arrive at our warehouse, they appear in Warehouse & Ship ready to dispatch.",
      },
    ],
  },
};

export function ShoppingTutorialSection() {
  const [activeModal, setActiveModal] = useState<TutorialMode | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeModal]);

  const activeData = activeModal ? TUTORIAL_DATA[activeModal] : null;

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <BookOpen className="h-3.5 w-3.5 text-[#0068A8]" />
              Shopping Guide
            </span>
            <h3 className="mt-1 text-lg font-semibold text-[var(--dark-main)]">
              How to Shop from Indonesia
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Click a guide below to view step-by-step instructions.
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveModal("self")}
            className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-[#f8fafc] cursor-pointer"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f0f0] text-[#0068A8]">
                <Boxes className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--dark-main)]">
                  Self-Shopping Tutorial
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Buy directly from Indonesian stores using your personal Suite ID address.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal("assisted")}
            className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-[#f8fafc] cursor-pointer"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f0f0] text-[#E01A35]">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--dark-main)]">
                  Assisted Shopping Tutorial
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Send us product links and let our team purchase and consolidate for you.
                </p>
              </div>
            </div>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
          </button>
        </div>
      </section>

      {activeModal && activeData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutorial-modal-title"
          data-lenis-prevent
          data-lenis-prevent-wheel
          className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setActiveModal(null)}
        >
          <div className="flex min-h-full items-center justify-center">
            <div
              data-lenis-prevent
              data-lenis-prevent-wheel
              className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-6 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    activeModal === "self"
                      ? "bg-[#0068A8]/10 text-[#0068A8]"
                      : "bg-[#E01A35]/10 text-[#E01A35]"
                  }`}
                >
                  {activeData.badge}
                </span>
                <h3
                  id="tutorial-modal-title"
                  className="mt-2 text-xl font-bold text-[var(--dark-main)]"
                >
                  {activeData.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{activeData.subtitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close tutorial"
                onClick={() => setActiveModal(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher Tabs inside Modal */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#f0f0f0] p-1">
              <button
                type="button"
                onClick={() => setActiveModal("self")}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeModal === "self"
                    ? "bg-white text-[#0068A8] shadow-xs"
                    : "text-slate-600 hover:text-[#070a0f]"
                }`}
              >
                Self-Shopping
              </button>
              <button
                type="button"
                onClick={() => setActiveModal("assisted")}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeModal === "assisted"
                    ? "bg-white text-[#E01A35] shadow-xs"
                    : "text-slate-600 hover:text-[#070a0f]"
                }`}
              >
                Assisted Shopping
              </button>
            </div>

            {/* Numbered Steps */}
            <ol className="mt-5 space-y-3.5">
              {activeData.steps.map((step, idx) => (
                <li
                  key={step.title}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-[#f8fafc] p-3.5"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                      activeModal === "self" ? "bg-[#0068A8]" : "bg-[#E01A35]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--dark-main)]">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Footer Actions */}
            <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-full border border-slate-200 bg-slate-100 px-5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
