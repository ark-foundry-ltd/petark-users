/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Pill, Building2, CalendarClock } from "lucide-react";
import {
  getMyPetTreatments,
  type OwnerTreatment,
  type Pagination,
} from "@/libs/api/reminder";
import { EmptyState, formatDate, ListSkeleton, Pager, StatusBadge } from "./health-ui";

const LIMIT = 10;

export default function TreatmentsList({ petId }: Readonly<{ petId: string }>) {
  const [items, setItems] = useState<OwnerTreatment[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [petId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getMyPetTreatments(petId, { page, limit: LIMIT })
      .then((res) => {
        if (cancelled) return;
        setItems(res.data);
        setPagination(res.pagination);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load treatments");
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
        title="No treatments yet"
        hint="Treatments recorded by your vet clinic will show up here."
      />
    );
  }

  return (
    <div>
      <ul className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
        {items.map((t) => (
          <li key={t._id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-acc-clr/10 p-2">
                  <Pill className="h-5 w-5 text-acc-clr" />
                </div>
                <div>
                  <p className="font-semibold text-pry-clr">{t.name}</p>
                  <p className="text-xs capitalize text-gray-500">{t.type}</p>
                </div>
              </div>
              <StatusBadge status={t.status} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-gray-600">
              {t.dosage && (
                <p>
                  <span className="text-gray-400">Dosage: </span>
                  {t.dosage}
                </p>
              )}
              {t.frequency && (
                <p>
                  <span className="text-gray-400">Frequency: </span>
                  {t.frequency}
                </p>
              )}
              <p>
                <span className="text-gray-400">Given: </span>
                {formatDate(t.administeredAt)}
              </p>
              {t.nextDueAt && (
                <p className="flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-gray-400">Next due: </span>
                  {formatDate(t.nextDueAt)}
                </p>
              )}
            </div>

            {t.clinicName && (
              <p className="mt-3 flex items-center gap-1 text-xs text-gray-500">
                <Building2 className="h-3.5 w-3.5" /> {t.clinicName}
              </p>
            )}
          </li>
        ))}
      </ul>

      {pagination && <Pager pagination={pagination} onPage={setPage} disabled={loading} />}
    </div>
  );
}