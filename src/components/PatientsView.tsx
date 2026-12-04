import { useState } from "react";
import { Stethoscope, Trash2, UserPlus } from "lucide-react";
import { SPECIES_SPECS } from "../data/speciesReference";
import type { AnimalProfile, WeightUnit } from "../types";
import { kgToLbs } from "../utils/vitalsEngine";

interface PatientsViewProps {
  patients: AnimalProfile[];
  activePatientId: string;
  weightUnit: WeightUnit;
  checkCountsByPatient: Record<string, number>;
  onSelectForCheck: (id: string) => void;
  onAddPatient: () => void;
  onDeletePatient: (id: string) => void;
}

export function PatientsView({
  patients,
  activePatientId,
  weightUnit,
  checkCountsByPatient,
  onSelectForCheck,
  onAddPatient,
  onDeletePatient,
}: PatientsViewProps) {
  const [speciesFilter, setSpeciesFilter] = useState<string>("all");

  const filtered =
    speciesFilter === "all"
      ? patients
      : patients.filter((p) => p.species === speciesFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
            Animal Patient Roster
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage baseline animal profiles calibrated for species, age, and weight.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddPatient}
          className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Animal Profile</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {[
          { id: "all", label: "All Animals" },
          { id: "dog", label: "Dogs" },
          { id: "cat", label: "Cats" },
          { id: "horse", label: "Horses" },
          { id: "rabbit", label: "Rabbits" },
          { id: "bird", label: "Birds" },
          { id: "cattle", label: "Cattle" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSpeciesFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              speciesFilter === tab.id
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No animal profiles match this species filter yet.
          </p>
          <button
            type="button"
            onClick={onAddPatient}
            className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            Add Animal Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((patient) => {
            const spec = SPECIES_SPECS[patient.species];
            const portrait = patient.avatarUrl || spec.portraitUrl;
            const isActive = patient.id === activePatientId;
            const checks = checkCountsByPatient[patient.id] ?? 0;
            const weightDisplay =
              weightUnit === "lbs"
                ? `${kgToLbs(patient.weightKg)} lbs`
                : `${patient.weightKg} kg`;

            return (
              <article
                key={patient.id}
                className={`bg-white dark:bg-slate-900 border rounded-xl overflow-hidden flex flex-col ${
                  isActive
                    ? "border-blue-600 dark:border-blue-500"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="aspect-square max-h-52 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                  {portrait ? (
                    <img
                      src={portrait}
                      alt={`${patient.name}, ${patient.breed} ${spec.label}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400">
                      <Stethoscope className="w-10 h-10 mb-2" />
                      <span className="text-xs font-medium">
                        {spec.label} Profile
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {spec.label} · {patient.breed} ·{" "}
                      <span className="font-mono-tabular">{checks}</span>{" "}
                      {checks === 1 ? "check" : "checks"}
                    </div>
                    <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                      {patient.name}
                    </h2>
                    <div className="text-xs font-mono-tabular text-slate-600 dark:text-slate-400">
                      {patient.ageYears} yrs · {weightDisplay} · {patient.sex}
                    </div>
                    {patient.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 line-clamp-2">
                        {patient.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onSelectForCheck(patient.id)}
                      className="flex-1 py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isActive ? "Active in Health Check" : "Start Health Check"}
                    </button>
                    {patients.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeletePatient(patient.id)}
                        aria-label={`Remove ${patient.name}`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
