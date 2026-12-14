import type { ComponentType, ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

type IconComponent = ComponentType<{ className?: string }>;

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none"
        />
      ))}
      <span className="sr-only">Loading data</span>
    </div>
  );
}

export function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: IconComponent;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
      {Icon && (
        <span aria-hidden="true" className="text-slate-400">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <p className="mt-3 text-sm font-semibold text-[var(--dark-main)]">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function DashboardErrorState({
  title,
  description,
  onRetry,
}: {
  title: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-red-200 bg-red-50/40 px-6 py-10 text-center">
      <span aria-hidden="true" className="text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <p role="alert" className="mt-3 text-sm font-semibold text-[var(--dark-main)]">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600">
        {description ?? "We could not reach the server. Check your connection and try again."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 cursor-pointer rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
