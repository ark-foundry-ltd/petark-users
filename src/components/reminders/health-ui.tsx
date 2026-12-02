// Shared bits for the owner health lists
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import type { Pagination as PaginationMeta } from "@/libs/api/reminder";

export const formatDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Africa/Lagos",
      })
    : "—";

export const formatDateTime = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      })
    : "—";

const BADGE_STYLES: Record<string, string> = {
  overdue: "bg-red-50 text-red-600 border-red-200",
  upcoming: "bg-amber-50 text-amber-700 border-amber-200",
  active: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  none: "bg-gray-50 text-gray-500 border-gray-200",
  sent: "bg-green-50 text-green-700 border-green-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        BADGE_STYLES[status] ?? BADGE_STYLES.none
      }`}
    >
      {label ?? status}
    </span>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-xl border border-gray-100 bg-gray-100" />
      ))}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 py-12 text-center">
      <Inbox className="h-8 w-8 text-gray-300" />
      <p className="text-acc-clr font-semibold">{title}</p>
      {hint && <p className="max-w-xs text-sm text-gray-500">{hint}</p>}
    </div>
  );
}

export function Pager({
  pagination,
  onPage,
  disabled,
}: {
  pagination: PaginationMeta;
  onPage: (page: number) => void;
  disabled?: boolean;
}) {
  if (pagination.totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between">
      <button
        onClick={() => onPage(pagination.page - 1)}
        disabled={disabled || pagination.page <= 1}
        className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" /> Prev
      </button>
      <span className="text-sm text-gray-500">
        Page {pagination.page} of {pagination.totalPages}
      </span>
      <button
        onClick={() => onPage(pagination.page + 1)}
        disabled={disabled || pagination.page >= pagination.totalPages}
        className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm disabled:opacity-40"
      >
        Next <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}