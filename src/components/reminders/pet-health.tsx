"use client";

import { useState } from "react";
import RemindersList from "./reminders-list";
import TreatmentsList from "./treatments-list";
import VaccinationsList from "./vaccinations-list";

const TABS = [
  { key: "reminders", label: "Reminders" },
  { key: "treatments", label: "Treatments" },
  { key: "vaccinations", label: "Vaccinations" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function PetHealth({ petId }: { petId: string }) {
  const [tab, setTab] = useState<TabKey>("reminders");

  return (
    <section>
      <div className="mb-5 flex gap-1 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.key
                ? "border-acc-clr text-acc-clr"
                : "border-transparent text-gray-500 hover:text-pry-clr"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "reminders" && <RemindersList petId={petId} />}
      {tab === "treatments" && <TreatmentsList petId={petId} />}
      {tab === "vaccinations" && <VaccinationsList petId={petId} />}
    </section>
  );
}