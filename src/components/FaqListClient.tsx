"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ALL_FAQS, FAQ_CATEGORIES, FaqSubCategory } from "@/data/faqData";

const CATEGORY_BADGE_STYLES: Record<FaqSubCategory, string> = {
  Account: "bg-[#0068A8]/10 text-[#0068A8]",
  Package: "bg-[#E01A35]/10 text-[#E01A35]",
  Shipment: "bg-amber-100 text-amber-800",
  Other: "bg-slate-100 text-slate-700",
};

export function FaqListClient() {
  const [activeTab, setActiveTab] = useState<"ALL" | FaqSubCategory>("ALL");
  const [openItem, setOpenItem] = useState<string | null>(ALL_FAQS[0]?.number ?? null);

  const visibleFaqs =
    activeTab === "ALL" ? ALL_FAQS : ALL_FAQS.filter((item) => item.category === activeTab);

  const handleTabChange = (nextTab: "ALL" | FaqSubCategory) => {
    setActiveTab(nextTab);
    const nextList =
      nextTab === "ALL" ? ALL_FAQS : ALL_FAQS.filter((item) => item.category === nextTab);
    setOpenItem(nextList[0]?.number ?? null);
  };

  return (
    <div>
      {/* Sub-category Tabs: All / Account / Package / Shipment / Dll */}
      <div className="mb-8 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
        <button
          type="button"
          onClick={() => handleTabChange("ALL")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.97] motion-reduce:transform-none cursor-pointer ${
            activeTab === "ALL"
              ? "bg-[#E01A35] text-white shadow-sm"
              : "border border-slate-200 bg-white text-[#070a0f] hover:border-[#0068A8] hover:text-[#0068A8]"
          }`}
        >
          All ({ALL_FAQS.length})
        </button>
        {FAQ_CATEGORIES.map((cat) => {
          const count = ALL_FAQS.filter((item) => item.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleTabChange(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.97] motion-reduce:transform-none cursor-pointer ${
                activeTab === cat
                  ? "bg-[#E01A35] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-[#070a0f] hover:border-[#0068A8] hover:text-[#0068A8]"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Accordion FAQ Cards */}
      <div className="space-y-3">
        {visibleFaqs.map((item, idx) => {
          const isOpen = openItem === item.number;
          return (
            <div
              key={item.number}
              className={`rounded-2xl border transition-colors duration-200 motion-reduce:transition-none ${
                isOpen
                  ? "border-[#0068A8]/35 bg-[#f8fbff] shadow-xs"
                  : "border-slate-200 bg-white"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenItem(isOpen ? null : item.number)}
                className="w-full px-5 py-5 sm:px-6 flex items-center justify-between gap-4 text-left cursor-pointer active:scale-[0.995] transition-transform duration-150 motion-reduce:transform-none"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full text-xs font-semibold tabular-nums flex items-center justify-center shrink-0 transition-colors duration-200 ${
                      isOpen
                        ? "bg-[#0068A8] text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide mb-1.5 ${
                        CATEGORY_BADGE_STYLES[item.category]
                      }`}
                    >
                      {item.category}
                    </span>
                    <h2 className="text-base sm:text-lg font-semibold leading-snug tracking-[-0.01em] text-[#070a0f]">
                      {item.question}
                    </h2>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? "rotate-180 text-[#0068A8]" : "text-slate-400"
                  }`}
                />
              </button>

              <div
                aria-hidden={!isOpen}
                style={{ transitionProperty: "grid-template-rows, opacity" }}
                className={`grid duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pl-[68px] sm:pl-[72px]">
                    <p className="text-sm sm:text-base leading-[160%] text-slate-600">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
