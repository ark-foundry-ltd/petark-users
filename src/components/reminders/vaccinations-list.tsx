/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Syringe, Building2, CalendarClock } from "lucide-react";
import {
  getMyPetVaccinations,
  type OwnerVaccination,
  type Pagination,
} from "@/libs/api/reminder";
import { EmptyState, formatDate, ListSkeleton, Pager, StatusBadge } from "./health-ui";

const LIMIT = 10;

export default function VaccinationsList({ petId }: Readonly<{ petId: string }>) {
  const [items, setItems] = useState<OwnerVaccination[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [petId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getMyPetVaccinations(petId, { page, limit: LIMIT })
      .then((res) => {
        if (cancelled) return;
        setItems(res.data);
        setPagination(res.pagination);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load vaccinations");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [petId, page]);

  if (loading && !items.length) return <ListSkeleton />;

  if (!items.length) {
    return (
      <EmptyState
        title="No vaccinations yet"
        hint="Vaccinations recorded by your vet clinic will show up here."
      />
    );
  }

  return (
    <div>
      <ul className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
        {items.map((v) => (
          <li key={v._id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-acc-clr/10 p-2">
                  <Syringe className="h-5 w-5 text-acc-clr" />
                </div>
                <div>
                  <p className="font-semibold text-pry-clr">{v.vaccineName}</p>
                  {v.batchNumber && (
                    <p className="text-xs text-gray-500">Batch {v.batchNumber}</p>
                  )}
                </div>
              </div>
              {v.dueStatus !== "none" && (
                <StatusBadge
                  status={v.dueStatus}
                  label={v.dueStatus === "overdue" ? "Booster overdue" : "Booster upcoming"}
                />
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-gray-600">
              <p>
                <span className="text-gray-400">Given: </span>
                {formatDate(v.administeredAt)}
              </p>
              {v.nextDueDate && (
                <p className="flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-gray-400">Next due: </span>
                  {formatDate(v.nextDueDate)}
                </p>
              )}
            </div>

            {v.clinicName && (
              <p className="mt-3 flex items-center gap-1 text-xs text-gray-500">
                <Building2 className="h-3.5 w-3.5" /> {v.clinicName}
              </p>
            )}
          </li>
        ))}
      </ul>

      {pagination && <Pager pagination={pagination} onPage={setPage} disabled={loading} />}
    </div>
  );
}