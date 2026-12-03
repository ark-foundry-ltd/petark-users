// src/components/appointments/getAppointment.tsx

'use client';

import { useEffect, useState, useRef } from "react";
import { getAppointments } from "@/libs/api/appointment";
import { useAuthStore } from "@/store/auth";
import { toast } from "sonner";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import {
  Calendar, User, MoreVertical, Trash2, ChevronDown, ChevronLeft, ChevronRight, Loader2
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { Appointment } from "@/libs/api/appointment";

dayjs.extend(isoWeek);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const FILTERS = ["Today", "This Week", "Last 30 Days", "All"] as const;
type Filter = typeof FILTERS[number];

const PAGE_SIZE = 5;

const STATUS_STYLES: Record<string, { dot: string; badge: string }> = {
  pending:   { dot: "bg-yellow-400", badge: "bg-yellow-50 text-yellow-700 border border-yellow-200" },
  confirmed: { dot: "bg-green-500",  badge: "bg-green-50 text-green-700 border border-green-200" },
  completed: { dot: "bg-blue-400",   badge: "bg-blue-50 text-blue-700 border border-blue-200" },
  cancelled: { dot: "bg-red-400",    badge: "bg-red-50 text-red-700 border border-red-200" },
};

const DESKTOP_GRID = "grid-cols-[2fr_1.5fr_1.2fr_56px]";

export default function GetAppointments() {
  const { profile } = useAuthStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filtered, setFiltered]         = useState<Appointment[]>([]);
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading]           = useState(true);
  const [openRow, setOpenRow]           = useState<string | null>(null);
  const [page, setPage]                 = useState(1);
  const dropdownRef                     = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      if (!profile || profile.type !== 'owner') { setLoading(false); return; }
      try {
        const data = await getAppointments();
        // newest-upcoming first; sort by date ascending so "next" appointment is on top
        const sorted = [...data].sort((a, b) => dayjs(b.timeBooked).valueOf() - dayjs(a.timeBooked).valueOf());
        setAppointments(sorted);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load appointments");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [profile]);

  useEffect(() => {
    const now = dayjs();
    let next: Appointment[];

    if (activeFilter === "Today") {
      next = appointments.filter(a => dayjs(a.date).isSame(now, "day"));
    } else if (activeFilter === "This Week") {
      next = appointments.filter(a =>
        dayjs(a.date).isSameOrAfter(now, "day") &&
        dayjs(a.date).isSameOrBefore(now.endOf("isoWeek"))
      );
    } else if (activeFilter === "Last 30 Days") {
      next = appointments.filter(a =>
        dayjs(a.date).isSameOrAfter(now, "day") &&
        dayjs(a.date).isSameOrBefore(now.add(30, "day"))
      );
    } else {
      // "All" — no date restriction
      next = appointments;
    }

    setFiltered(next);
    setPage(1); // reset to first page whenever filter or data changes
  }, [activeFilter, appointments]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!profile || profile.type !== 'owner') {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sec-ff">
        <div className="flex flex-col items-center py-10">
          <User className="w-10 h-10 text-gray-200 mb-3" />
          <p className="text-gray-400 font-semibold text-sm">Access Restricted</p>
          <p className="text-gray-300 text-xs mt-1 pry-ff">Please login as a pet owner.</p>
        </div>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const ActionsMenu = ({ id, layer }: { id: string; layer: "z-10" | "z-40" }) => (
    <div className="relative">
      <button
        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        onClick={() => setOpenRow(openRow === id ? null : id)}
        aria-label="Appointment actions"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {openRow === id && (
        <>
          <div className={`fixed inset-0 ${layer}`} onClick={() => setOpenRow(null)} />
          <div className={`absolute right-0 top-8 bg-white border border-gray-100 rounded-lg shadow-lg w-32 py-1 ${layer === "z-10" ? "z-20" : "z-50"}`}>
            <button
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 transition-colors sec-ff"
              onClick={() => { setOpenRow(null); toast.error('Delete coming soon!'); }}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sec-ff">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 lg:px-6 py-4 border-b border-gray-100 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-green-50 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-acc-clr" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-sec-clr sec-ff">Upcoming Appointments</h2>
            <p className="text-[10px] text-gray-400 pry-ff">Track and manage your pet visits.</p>
          </div>
        </div>

        {/* Filter dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(o => !o)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors sec-ff"
          >
            {activeFilter}
            <ChevronDown size={12} className={`text-gray-400 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-100 rounded-lg shadow-lg z-20 overflow-hidden py-1">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => { setActiveFilter(f); setDropdownOpen(false); }}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors sec-ff
                    ${activeFilter === f
                      ? 'font-bold text-acc-clr bg-green-50'
                      : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin text-acc-clr h-5 w-5" />
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center py-10">
          <Calendar className="w-10 h-10 text-gray-200 mb-3" />
          <p className="text-sm text-gray-400 font-semibold sec-ff">No appointments for {activeFilter.toLowerCase()}</p>
          <p className="text-xs text-gray-300 mt-1 pry-ff">Try a different filter or book a new appointment.</p>
        </div>
      )}

      {/* List */}
      {!loading && filtered.length > 0 && (
        <>
          {/* Column headers - hidden on mobile */}
          <div className={`hidden sm:grid ${DESKTOP_GRID} gap-3 px-4 lg:px-6 py-2.5 bg-gray-50 border-b border-gray-100`}>
            {["Pet", "Date & Time", "Status", ""].map((h, i) => (
              <span key={i} className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide sec-ff">{h}</span>
            ))}
          </div>

          <div className="divide-y divide-gray-100">
            {pageItems.map(a => {
              const status = STATUS_STYLES[a.status] ?? { dot: "bg-gray-300", badge: "bg-gray-50 text-gray-500 border border-gray-200" };
              const clinicName = a.clinic?.clinicName ?? '—';
              const statusLabel = a.status.charAt(0).toUpperCase() + a.status.slice(1);

              return (
                <div key={a._id}>

                  {/* ── Desktop row ── */}
                  <div className={`hidden sm:grid ${DESKTOP_GRID} gap-3 items-center px-4 lg:px-6 py-3.5 hover:bg-gray-50 transition-colors`}>
                    <Link href={`/dashboard/appointments/${a._id}`} className="contents">
                      {/* Pet */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-green-50 border border-gray-100 shrink-0">
                          {a.pet?.photo ? (
                            <Image width={36} height={36} src={a.pet.photo} alt={a.pet?.name ?? 'Pet'} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-sm">🐾</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-sec-clr sec-ff truncate">{a.pet?.name ?? '—'}</p>
                          <p className="text-[11px] text-gray-400 pry-ff truncate">{clinicName}</p>
                        </div>
                      </div>

                      {/* Date & Time */}
                      <div>
                        <p className="text-xs font-semibold text-sec-clr sec-ff">{dayjs(a.date).format("DD MMM YYYY")}</p>
                        <p className="text-[11px] text-gray-400 pry-ff">{dayjs(a.date).format("hh:mm A")}</p>
                      </div>

                      {/* Status */}
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full sec-ff w-fit ${status.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                        {statusLabel}
                      </span>
                    </Link>

                    {/* Actions */}
                    <div className="flex justify-end">
                      <ActionsMenu id={a._id} layer="z-10" />
                    </div>
                  </div>

                  {/* ── Mobile row ── */}
                  <div className="sm:hidden flex items-start gap-2 px-4 py-3.5 hover:bg-gray-50 transition-colors">
                    <Link href={`/dashboard/appointments/${a._id}`} className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Pet photo */}
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-green-50 border border-gray-100 shrink-0">
                        {a.pet?.photo ? (
                          <Image width={40} height={40} src={a.pet.photo} alt={a.pet?.name ?? 'Pet'} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-base">🐾</div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-sec-clr sec-ff truncate">{a.pet?.name ?? '—'}</p>
                          <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full sec-ff shrink-0 ${status.badge}`}>
                            <span className={`w-1 h-1 rounded-full ${status.dot}`} />
                            {statusLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 pry-ff truncate">{clinicName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Calendar size={10} className="text-gray-300" />
                          <p className="text-[10px] text-gray-500 pry-ff">
                            {dayjs(a.date).format("DD MMM · hh:mm A")}
                          </p>
                        </div>
                      </div>
                    </Link>

                    {/* Actions */}
                    <div className="shrink-0">
                      <ActionsMenu id={a._id} layer="z-40" />
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 px-4 lg:px-6 py-3 border-t border-gray-100">
              <p className="text-[11px] text-gray-400 sec-ff">
                Page {page} of {totalPages} · {filtered.length} appointment{filtered.length !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}