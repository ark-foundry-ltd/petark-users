/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Bell,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  MessageSquare,
  Pill,
  Smartphone,
  Syringe,
} from "lucide-react";
import {
  getMyReminders,
  type OwnerReminder,
  type Pagination,
  type ReminderChannel,
  type ReminderSourceType,
} from "@/libs/api/reminder";

const LIMIT = 3;

const FILTERS: { label: string; value: ReminderSourceType | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Treatments", value: "treatment" },
  { label: "Vaccines", value: "vaccination" },
  { label: "Appointments", value: "appointment" },
];

const CHANNEL_ICON: Record<ReminderChannel, typeof Bell> = {
  push: Smartphone,
  sms: MessageSquare,
  email: Mail,
};

const SOURCE_STYLE: Record<ReminderSourceType, { icon: typeof Bell; box: string }> = {
  treatment: { icon: Pill, box: "bg-blue-50 text-blue-600" },
  vaccination: { icon: Syringe, box: "bg-green-50 text-green-600" },
  appointment: { icon: CalendarCheck, box: "bg-purple-50 text-purple-600" },
};

const lagos = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", ...opts });

// calendar days from today to the due date, in Lagos time
const dayDiff = (iso: string) => {
  const ymd = (d: Date | string) =>
    new Date(d).toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  // eslint-disable-next-line react-hooks/purity
  const today = new Date(ymd(new Date())).getTime();
  return Math.round((new Date(ymd(iso)).getTime() - today) / 86400000);
};

const relativeLabel = (iso: string) => {
  const n = dayDiff(iso);
  if (n <= 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `In ${n} days`;
};

export default function RemindersList({ petId }: { petId?: string }) {
  const [items, setItems] = useState<OwnerReminder[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [type, setType] = useState<ReminderSourceType | "all">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [petId, type]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    // pending = reminders that haven't fired yet, soonest first
    getMyReminders({
      page,
      limit: LIMIT,
      status: "pending",
      ...(petId && { petId }),
      ...(type !== "all" && { type }),
    })
      .then((res) => {
        if (cancelled) return;
        setItems(res.data);
        setPagination(res.pagination);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load reminders");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [petId, type, page]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 lg:px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
            <Bell className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-sec-clr sec-ff">Upcoming Reminders</h2>
            <p className="text-[10px] text-gray-400 pry-ff">
              {pagination
                ? `${pagination.total} scheduled by your clinics`
                : "Scheduled by your clinics"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setType(f.value)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors sec-ff ${
                type === f.value
                  ? "bg-acc-clr text-white border-acc-clr"
                  : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 lg:p-6">
        {loading && !items.length ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 text-acc-clr animate-spin" />
          </div>
        ) : !items.length ? (
          <div className="flex flex-col items-center py-8">
            <Bell className="w-10 h-10 text-gray-200 mb-3" />
            <p className="text-sm text-gray-400 sec-ff">No upcoming reminders</p>
            <p className="text-xs text-gray-300 mt-1 pry-ff">
              Reminders your clinic sets will appear here
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${
              loading ? "opacity-60" : ""
            }`}
          >
            {items.map((r) => {
              const src = SOURCE_STYLE[r.sourceType] ?? {
                icon: Bell,
                box: "bg-gray-100 text-gray-500",
              };
              const Icon = src.icon;
              const soon = dayDiff(r.dueDate) <= 1;

              return (
                <div
                  key={r._id}
                  className="flex flex-col rounded-xl border border-gray-100 p-3 lg:p-4 hover:bg-gray-50 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${src.box}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-sec-clr sec-ff truncate">{r.title}</p>
                        <p className="text-xs text-gray-500 pry-ff truncate">
                          {r.petName ?? "Your pet"}
                          <span className="capitalize"> · {r.sourceType}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 sec-ff ${
                        soon
                          ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                          : "bg-green-50 text-green-700 border border-green-200"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${soon ? "bg-yellow-400" : "bg-green-500"}`}
                      />
                      {relativeLabel(r.dueDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-2.5">
                    <span className="flex items-center gap-1 text-[10px] text-gray-500 pry-ff">
                      <CalendarCheck className="w-3 h-3 text-gray-300" />
                      {lagos(r.dueDate, { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-gray-500 pry-ff">
                      <Clock className="w-3 h-3 text-gray-300" />
                      {lagos(r.dueDate, { hour: "2-digit", minute: "2-digit", hour12: true })}
                    </span>
                  </div>

                  {r.message && (
                    <p className="text-[11px] text-gray-500 pry-ff mt-2 line-clamp-2">{r.message}</p>
                  )}

                  <div className="flex items-center justify-between gap-2 mt-auto pt-3 text-[10px] text-gray-400 pry-ff">
                    {r.clinicName ? (
                      <span className="flex items-center gap-1 min-w-0">
                        <Building2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">{r.clinicName}</span>
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="flex items-center gap-1.5 shrink-0">
                      {r.channels?.map((c) => {
                        const ChIcon = CHANNEL_ICON[c];
                        return ChIcon ? <ChIcon key={c} className="w-3 h-3" /> : null;
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 px-1 pt-4 mt-3 border-t border-gray-100">
            <p className="text-[11px] text-gray-400 sec-ff">
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} reminder
              {pagination.total !== 1 ? "s" : ""}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={loading || pagination.page <= 1}
                className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={loading || pagination.page >= pagination.totalPages}
                className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}