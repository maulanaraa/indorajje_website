import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export function AdminPaginator({ total }: { total: number }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-4 border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
      <div className="flex items-center gap-2">
        <span>Items per page:</span>
        <span className="rounded border border-slate-200 bg-white px-2 py-1 font-medium text-slate-800">
          15
        </span>
      </div>
      <span>
        1 &ndash; {total} of {total}
      </span>
      <div className="flex items-center gap-1 text-slate-400">
        <button type="button" disabled className="rounded p-1" aria-label="First page">
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button type="button" disabled className="rounded p-1" aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" disabled className="rounded p-1" aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </button>
        <button type="button" disabled className="rounded p-1" aria-label="Last page">
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
