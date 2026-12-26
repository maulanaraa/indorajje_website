"use client";

import { useState, useSyncExternalStore } from "react";
import { WAREHOUSE_ADDRESS } from "@/data/marketplaces";
import { getStoredAuth } from "@/lib/api-client";
import { Check, Copy, MapPin } from "lucide-react";

const subscribe = () => () => {};

export function WarehouseAddressCard() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const suiteNo = useSyncExternalStore(
    subscribe,
    () => getStoredAuth().user?.suiteNo || WAREHOUSE_ADDRESS.suiteExample,
    () => WAREHOUSE_ADDRESS.suiteExample
  );

  const copyFields = [
    { label: "Address Line 1", value: WAREHOUSE_ADDRESS.addressLine },
    { label: "Address Line 2 (Suite ID)", value: suiteNo },
    { label: "District / City", value: `${WAREHOUSE_ADDRESS.district}, ${WAREHOUSE_ADDRESS.city}` },
    { label: "Province & Postal Code", value: `${WAREHOUSE_ADDRESS.province}, ${WAREHOUSE_ADDRESS.postalCode}` },
    { label: "Phone (Warehouse)", value: WAREHOUSE_ADDRESS.phone },
  ];

  async function handleCopy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  }

  async function handleCopyAll() {
    const fullAddress = copyFields.map((f) => `${f.label}: ${f.value}`).join("\n");
    await handleCopy("__ALL__", fullAddress);
  }

  const isAllCopied = copiedKey === "__ALL__";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0068A8]">
            <MapPin className="h-3.5 w-3.5 text-[#E01A35]" />
            Indonesia Warehouse Hub
          </span>
          <h3 className="mt-1 text-lg font-semibold text-[var(--dark-main)]">
            {WAREHOUSE_ADDRESS.hubName}
          </h3>
        </div>
        <button
          type="button"
          onClick={handleCopyAll}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-[#070a0f] transition-colors hover:bg-slate-200 cursor-pointer"
        >
          {isAllCopied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied Full Address
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Full Address
            </>
          )}
        </button>
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {copyFields.map((field) => {
          const isCopied = copiedKey === field.label;
          return (
            <div key={field.label} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">{field.label}</p>
                <p className="truncate tabular-nums text-sm font-medium text-[var(--dark-main)]">
                  {field.value}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(field.label, field.value)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:border-slate-300 cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    Copy
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Operating Hours: {WAREHOUSE_ADDRESS.hours}
      </p>
    </div>
  );
}
