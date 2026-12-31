"use client";

import { useState } from "react";

export interface CustomerSearchOption {
  id: string;
  name: string;
  suiteNo: string;
}

export function CustomerSearchSelect({
  customers,
  value,
  onChange,
  placeholder = "Ketik / paste Suite ID atau nama customer...",
  inputClassName = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand-accent)] focus:outline-none",
}: {
  customers: CustomerSearchOption[];
  value: string;
  onChange: (customerId: string) => void;
  placeholder?: string;
  inputClassName?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const selected = customers.find((c) => c.id === value);
  const displayValue = open
    ? query
    : selected
      ? `${selected.name} (${selected.suiteNo})`
      : query;

  const q = query.trim().toLowerCase();
  const matches = customers.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.suiteNo.toLowerCase().includes(q)
  );

  return (
    <div className="relative">
      <input
        type="text"
        value={displayValue}
        onFocus={() => {
          setQuery(selected ? `${selected.name} (${selected.suiteNo})` : query);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          const val = e.target.value;
          setQuery(val);
          setOpen(true);
          const trimmed = val.trim().toLowerCase();
          const exact = customers.find(
            (c) =>
              c.suiteNo.toLowerCase() === trimmed ||
              `${c.name} (${c.suiteNo})`.toLowerCase() === trimmed
          );
          onChange(exact ? exact.id : "");
        }}
        placeholder={placeholder}
        className={inputClassName}
      />
      {open && (
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {matches.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-400">Customer tidak ditemukan.</p>
          ) : (
            matches.slice(0, 30).map((c) => (
              <button
                key={c.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(c.id);
                  setQuery(`${c.name} (${c.suiteNo})`);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer ${
                  value === c.id ? "bg-slate-50 font-semibold text-slate-900" : "text-slate-700"
                }`}
              >
                <span className="truncate">{c.name}</span>
                <span className="ml-2 shrink-0 font-mono text-[11px] text-slate-500">
                  {c.suiteNo}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
