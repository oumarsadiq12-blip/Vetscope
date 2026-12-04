import { useState } from "react";
import { X } from "lucide-react";
import { SPECIES_SPECS } from "../data/speciesReference";
import type { AnimalProfile, SpeciesId, WeightUnit } from "../types";
import { kgToLbs, lbsToKg } from "../utils/vitalsEngine";

interface PatientModalProps {
  isOpen: boolean;
  weightUnit: WeightUnit;
  onClose: () => void;
  onSave: (profile: AnimalProfile) => void;
}

export function PatientModal({
  isOpen,
  weightUnit,
  onClose,
  onSave,
}: PatientModalProps) {
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<SpeciesId>("dog");
  const [breed, setBreed] = useState("");
  const [ageYears, setAgeYears] = useState("4");
  const [weightInput, setWeightInput] = useState(
    weightUnit === "lbs" ? String(kgToLbs(22)) : "22"
  );
  const [sex, setSex] =
    useState<AnimalProfile["sex"]>("Male (Neutered)");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSpeciesSelect = (sp: SpeciesId) => {
    setSpecies(sp);
    const defKg = SPECIES_SPECS[sp].defaultWeightKg;
    setWeightInput(weightUnit === "lbs" ? String(kgToLbs(defKg)) : String(defKg));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const rawWeight = Number(weightInput) || SPECIES_SPECS[species].defaultWeightKg;
    const weightKg = weightUnit === "lbs" ? lbsToKg(rawWeight) : rawWeight;

    onSave({
      id: `patient-${Date.now()}`,
      name: trimmedName,
      species,
      breed: breed.trim() || "Mixed / Unspecified",
      ageYears: Math.max(0, Number(ageYears) || 1),
      weightKg,
      sex,
      notes: notes.trim() || undefined,
      avatarUrl: SPECIES_SPECS[species].portraitUrl,
    });

    setName("");
    setBreed("");
    setNotes("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-new-patient-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="modal-new-patient-title"
            className="text-base font-display font-bold text-slate-900 dark:text-slate-100"
          >
            Add Animal Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="np-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Animal Name
              </label>
              <input
                id="np-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Bella"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label
                htmlFor="np-species"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Species
              </label>
              <select
                id="np-species"
                value={species}
                onChange={(e) =>
                  handleSpeciesSelect(e.target.value as SpeciesId)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {(["dog", "cat", "horse", "rabbit", "bird", "cattle"] as SpeciesId[]).map(
                  (sp) => (
                    <option key={sp} value={sp}>
                      {SPECIES_SPECS[sp].label}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="np-breed"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Breed
              </label>
              <input
                id="np-breed"
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="e.g., Border Collie"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label
                htmlFor="np-sex"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Sex / Status
              </label>
              <select
                id="np-sex"
                value={sex}
                onChange={(e) =>
                  setSex(e.target.value as AnimalProfile["sex"])
                }
                className="w-full h-10 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Male (Neutered)">Male (Neutered)</option>
                <option value="Male (Intact)">Male (Intact)</option>
                <option value="Female (Spayed)">Female (Spayed)</option>
                <option value="Female (Intact)">Female (Intact)</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="np-age"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Age (years)
              </label>
              <input
                id="np-age"
                type="number"
                step="0.5"
                min="0"
                value={ageYears}
                onChange={(e) => setAgeYears(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label
                htmlFor="np-weight"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
              >
                Weight ({weightUnit})
              </label>
              <input
                id="np-weight"
                type="number"
                step="0.1"
                min="0.01"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="np-notes"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Medical / Diet Notes (Optional)
            </label>
            <textarea
              id="np-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, chronic conditions, medications..."
              className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
