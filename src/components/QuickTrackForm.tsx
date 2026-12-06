"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

const SAMPLE_CODES = [
  { code: "RB-98210", label: "Express · Malé" },
  { code: "RB-77401", label: "Regular · Tokyo" },
  { code: "RB-10203", label: "Redbox (10, 20, 30) · Malé" },
  { code: "RB-55109", label: "Priority · Delivered" },
  { code: "RB-30199", label: "Express · Customs Hold" },
];

export function QuickTrackForm({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = code.trim();
    if (!cleaned) return;
    router.push(`/track/${encodeURIComponent(cleaned)}`);
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Tracking No. / AWB (e.g. RB-98210)"
            aria-label="Tracking Number"
            className="w-full rounded-full border border-slate-300 bg-white py-3.5 pl-11 pr-5 text-sm text-[var(--dark-main)] placeholder:text-slate-400 focus:border-[var(--brand-accent)] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-[var(--brand-accent)] px-7 py-3.5 text-sm font-semibold text-white cursor-pointer"
        >
          Track Shipment
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span>Sample codes:</span>
        {SAMPLE_CODES.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => router.push(`/track/${item.code}`)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 tabular-nums text-[11px] text-slate-700 cursor-pointer"
          >
            {item.code} ({item.label})
          </button>
        ))}
      </div>
    </div>
  );
}
