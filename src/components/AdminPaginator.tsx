"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface AdminPaginatorProps {
  total: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (nextPage: number) => void;
}

export function AdminPaginator({
  total,
  page = 1,
  pageSize = 15,
  onPageChange,
}: AdminPaginatorProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(total, safePage * pageSize);
  const canPrev = Boolean(onPageChange) && safePage > 1;
  const canNext = Boolean(onPageChange) && safePage < totalPages;

  return (
    <div className="flex flex-wrap items-center justify-end gap-4 border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
      <div className="flex items-center gap-2">
        <span>Items per page:</span>
        <span className="rounded border border-slate-200 bg-white px-2 py-1 font-medium text-slate-800">
          {pageSize}
        </span>
      </div>
      <span className="tabular-nums">
        {start} &ndash; {end} of {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange?.(1)}
          className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
          aria-label="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange?.(safePage - 1)}
          className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange?.(safePage + 1)}
          className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange?.(totalPages)}
          className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
          aria-label="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
