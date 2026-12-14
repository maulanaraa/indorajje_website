"use client";

import { useState } from "react";
import { ALL_FAQS, FAQ_CATEGORIES, FaqSubCategory } from "@/data/faqData";

export function FaqListClient() {
  const [activeTab, setActiveTab] = useState<"ALL" | FaqSubCategory>("ALL");

  const visibleFaqs =
    activeTab === "ALL" ? ALL_FAQS : ALL_FAQS.filter((item) => item.category === activeTab);

  return (
    <div>
      {/* Sub-category Tabs: All / Account / Package / Shipment / Dll */}
      <div className="mb-8 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("ALL")}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "ALL"
              ? "bg-[var(--brand-accent)] text-white"
              : "border border-[var(--dark-main)]/15 bg-white text-[var(--dark-main)] hover:border-[var(--brand-accent)]"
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
              onClick={() => setActiveTab(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === cat
                  ? "bg-[var(--brand-accent)] text-white"
                  : "border border-[var(--dark-main)]/15 bg-white text-[var(--dark-main)] hover:border-[var(--brand-accent)]"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-[var(--dark-main)]/15">
        {visibleFaqs.map((item, idx) => (
          <div
            key={item.number}
            className="group py-8 md:py-10 flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-12"
          >
            <div className="flex items-start gap-5 md:w-[420px] shrink-0">
              <span className="w-10 h-10 rounded-full bg-[#c3c3c3] group-hover:bg-[var(--brand-accent)] text-[#f9f9ff] text-base font-medium tabular-nums flex items-center justify-center shrink-0 transition-colors duration-300">
                {idx + 1}
              </span>
              <div>
                <span className="inline-block rounded-full bg-[var(--dark-main)]/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--dark-main)]/65 mb-1.5">
                  {item.category}
                </span>
                <h2 className="text-xl font-semibold leading-[125%] tracking-[-0.015em] text-[var(--dark-main)]">
                  {item.question}
                </h2>
              </div>
            </div>

            <p className="text-base leading-[155%] text-[var(--dark-main)]/80 md:max-w-[580px] w-full md:pt-6">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
