import { useRef, useState } from "react";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Stethoscope,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  CLINICAL_CASE_PRESETS,
  SPECIES_SPECS,
  SYMPTOM_CATEGORIES,
} from "../data/speciesReference";
import type {
  AnimalProfile,
  HydrationStatus,
  MucousMembraneStatus,
  SpeciesId,
  TempUnit,
  VitalsInput,
  WeightUnit,
} from "../types";
import { cToF, fToC, kgToLbs } from "../utils/vitalsEngine";

interface IntakeConsoleProps {
  patients: AnimalProfile[];
  activePatient: AnimalProfile;
  onSelectPatient: (id: string) => void;
  onQuickSpeciesChange: (species: SpeciesId) => void;
  onOpenNewPatientModal: () => void;
  vitals: VitalsInput;
  onVitalsChange: (next: VitalsInput) => void;
  tempUnit: TempUnit;
  onTempUnitChange: (unit: TempUnit) => void;
  weightUnit: WeightUnit;
  selectedSymptoms: string[];
  onToggleSymptom: (symptom: string) => void;
  duration: string;
  onDurationChange: (val: string) => void;
  appetite: string;
  onAppetiteChange: (val: string) => void;
  clinicalNotes: string;
  onClinicalNotesChange: (val: string) => void;
  photoDataUrl: string | null;
  onPhotoChange: (dataUrl: string | null, mimeType?: string) => void;
  onLoadPreset: (presetId: string) => void;
  onResetCheck: () => void;
  onRunAssessment: () => void;
  isAssessing: boolean;
}

const BCS_LABELS: Record<number, string> = {
  1: "Emaciated",
  2: "Very Thin",
  3: "Thin",
  4: "Lean Ideal",
  5: "Ideal",
  6: "Slightly Heavy",
  7: "Overweight",
  8: "Obese",
  9: "Severely Obese",
};

export function IntakeConsole({
  patients,
  activePatient,
  onSelectPatient,
  onQuickSpeciesChange,
  onOpenNewPatientModal,
  vitals,
  onVitalsChange,
  tempUnit,
  onTempUnitChange,
  weightUnit,
  selectedSymptoms,
  onToggleSymptom,
  duration,
  onDurationChange,
  appetite,
  onAppetiteChange,
  clinicalNotes,
  onClinicalNotesChange,
  photoDataUrl,
  onPhotoChange,
  onLoadPreset,
  onResetCheck,
  onRunAssessment,
  isAssessing,
}: IntakeConsoleProps) {
  const [openCategory, setOpenCategory] = useState<string>("gi");
  const [showPresets, setShowPresets] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const spec = SPECIES_SPECS[activePatient.species];
  const hrSpec = spec.heartRateBpm(activePatient.weightKg);

  const displayTemp =
    vitals.temperatureC === null
      ? ""
      : tempUnit === "F"
      ? String(cToF(vitals.temperatureC))
      : String(vitals.temperatureC);

  const handleTempInput = (raw: string) => {
    if (raw.trim() === "") {
      onVitalsChange({ ...vitals, temperatureC: null });
      return;
    }
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    onVitalsChange({
      ...vitals,
      temperatureC: tempUnit === "F" ? fToC(parsed) : Number(parsed.toFixed(1)),
    });
  };

  const handlePhotoFile = (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose a valid JPG, PNG, or WebP image file.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setPhotoError("Image must be under 6 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onPhotoChange(reader.result, file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const weightDisplay =
    weightUnit === "lbs"
      ? `${kgToLbs(activePatient.weightKg)} lbs`
      : `${activePatient.weightKg} kg`;

  return (
    <aside className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Patient & Species Selector Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Patient &amp; Vital Intake
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowPresets((v) => !v)}
              className="px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Sample Cases
            </button>
            <button
              type="button"
              onClick={onResetCheck}
              title="Reset vitals to species baseline"
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              aria-label="Reset vitals and symptoms"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showPresets && (
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-2 space-y-1">
            <div className="px-1.5 py-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Load a realistic clinical scenario:
            </div>
            {CLINICAL_CASE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onLoadPreset(preset.id);
                  setShowPresets(false);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {preset.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                  {preset.subtitle}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Active Patient Dropdown + New Patient */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Select animal patient"
            value={activePatient.id}
            onChange={(e) => onSelectPatient(e.target.value)}
            className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({SPECIES_SPECS[p.species].label} · {p.breed})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenNewPatientModal}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* Clean Unboxed Patient Metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {spec.scientificGroup}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{activePatient.ageYears} yrs</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{weightDisplay}</span>
          <span aria-hidden="true">·</span>
          <span>{activePatient.sex}</span>
        </div>

        {/* Quick Species Calibration Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(["dog", "cat", "horse", "rabbit", "bird", "cattle"] as SpeciesId[]).map(
            (sp) => {
              const active = activePatient.species === sp;
              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onQuickSpeciesChange(sp)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {SPECIES_SPECS[sp].label}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Vital Signs Measurement Inputs */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Vital Signs
          </span>
          <div className="inline-flex p-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
            {(["C", "F"] as TempUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onTempUnitChange(u)}
                className={`px-2 py-0.5 text-[11px] font-mono font-medium rounded-xs transition-colors cursor-pointer ${
                  tempUnit === u
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Core Temp */}
          <div>
            <label
              htmlFor="input-temp"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Temperature (°{tempUnit})
            </label>
            <input
              id="input-temp"
              type="number"
              step="0.1"
              value={displayTemp}
              onChange={(e) => handleTempInput(e.target.value)}
              placeholder={
                tempUnit === "F"
                  ? `${cToF(spec.temperatureC.minNormal)}`
                  : `${spec.temperatureC.minNormal}`
              }
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Heart Rate */}
          <div>
            <label
              htmlFor="input-hr"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Heart Rate (bpm)
            </label>
            <input
              id="input-hr"
              type="number"
              step={hrSpec.step}
              value={vitals.heartRateBpm ?? ""}
              onChange={(e) =>
                onVitalsChange({
                  ...vitals,
                  heartRateBpm:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder={`${hrSpec.minNormal}-${hrSpec.maxNormal}`}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Respiratory Rate */}
          <div>
            <label
              htmlFor="input-rr"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Resp Rate (/min)
            </label>
            <input
              id="input-rr"
              type="number"
              step={spec.respiratoryRateBpm.step}
              value={vitals.respiratoryRateBpm ?? ""}
              onChange={(e) =>
                onVitalsChange({
                  ...vitals,
                  respiratoryRateBpm:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder={`${spec.respiratoryRateBpm.minNormal}-${spec.respiratoryRateBpm.maxNormal}`}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* CRT */}
          <div>
            <label
              htmlFor="input-crt"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Capillary Refill (s)
            </label>
            <input
              id="input-crt"
              type="number"
              step="0.5"
              min="0.5"
              max="8"
              value={vitals.crtSeconds ?? ""}
              onChange={(e) =>
                onVitalsChange({
                  ...vitals,
                  crtSeconds:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder="< 2.0"
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-tabular text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Mucous Membranes & Hydration */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="select-mm"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Gum / Mucous Color
            </label>
            <select
              id="select-mm"
              value={vitals.mucousMembranes}
              onChange={(e) =>
                onVitalsChange({
                  ...vitals,
                  mucousMembranes: e.target.value as MucousMembraneStatus,
                })
              }
              className="w-full h-10 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="pink_moist">Pink &amp; Moist</option>
              <option value="pale">Pale / White</option>
              <option value="brick_red">Brick Red</option>
              <option value="cyanotic">Blue / Gray</option>
              <option value="icteric">Yellow / Icteric</option>
              <option value="not_checked">Not Checked</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="select-hydration"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Skin Tent / Hydration
            </label>
            <select
              id="select-hydration"
              value={vitals.hydration}
              onChange={(e) =>
                onVitalsChange({
                  ...vitals,
                  hydration: e.target.value as HydrationStatus,
                })
              }
              className="w-full h-10 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="normal_lt1s">Normal (&lt;1s snap)</option>
              <option value="mild_1_2s">Mild Delay (1-2s)</option>
              <option value="delayed_gt2s">Delayed (&gt;2s tent)</option>
              <option value="not_checked">Not Checked</option>
            </select>
          </div>
        </div>

        {/* Body Condition Score */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-600 dark:text-slate-400">
              Body Condition Score
            </span>
            <span className="font-mono-tabular font-medium text-slate-900 dark:text-slate-100">
              {vitals.bodyConditionScore}/9 · {BCS_LABELS[vitals.bodyConditionScore]}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={9}
            step={1}
            aria-label="Body condition score 1 to 9"
            value={vitals.bodyConditionScore}
            onChange={(e) =>
              onVitalsChange({
                ...vitals,
                bodyConditionScore: Number(e.target.value),
              })
            }
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      </div>

      {/* Symptom Matrix */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Observed Symptoms
          </span>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            {selectedSymptoms.length} selected
          </span>
        </div>

        <div className="space-y-2">
          {SYMPTOM_CATEGORIES.map((cat) => {
            const isOpen = openCategory === cat.id;
            const activeInCat = cat.items.filter((s) =>
              selectedSymptoms.includes(s)
            ).length;

            return (
              <div
                key={cat.id}
                className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenCategory(isOpen ? "" : cat.id)}
                  className="w-full px-3 py-2 flex items-center justify-between text-left bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    {cat.label}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                    {activeInCat > 0 && (
                      <span className="text-blue-700 dark:text-blue-400 font-semibold">
                        {activeInCat}
                      </span>
                    )}
                    {isOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="p-2.5 flex flex-wrap gap-1.5 bg-white dark:bg-slate-900">
                    {cat.items.map((item) => {
                      const active = selectedSymptoms.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => onToggleSymptom(item)}
                          className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors text-left cursor-pointer ${
                            active
                              ? "bg-blue-700 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Duration & Appetite */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label
              htmlFor="select-duration"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Duration
            </label>
            <select
              id="select-duration"
              value={duration}
              onChange={(e) => onDurationChange(e.target.value)}
              className="w-full h-10 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Routine Check">Routine Check</option>
              <option value="Sudden (< 4 hours)">Sudden (&lt; 4 hrs)</option>
              <option value="Under 12 hours">Under 12 hours</option>
              <option value="12-24 hours">12–24 hours</option>
              <option value="2-3 days">2–3 days</option>
              <option value="Over 3 days">Over 3 days</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="select-appetite"
              className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
            >
              Appetite &amp; Water
            </label>
            <select
              id="select-appetite"
              value={appetite}
              onChange={(e) => onAppetiteChange(e.target.value)}
              className="w-full h-10 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Normal food & water intake">Normal intake</option>
              <option value="Reduced appetite, drinking normally">Reduced food</option>
              <option value="Refusing food, sipping small amounts">Refusing food</option>
              <option value="Refusing both food and water">No food or water</option>
              <option value="Excessive thirst">Excessive thirst</option>
            </select>
          </div>
        </div>

        {/* Clinical Notes */}
        <div>
          <label
            htmlFor="textarea-notes"
            className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
          >
            Observations &amp; Context
          </label>
          <textarea
            id="textarea-notes"
            rows={3}
            value={clinicalNotes}
            onChange={(e) => onClinicalNotesChange(e.target.value)}
            placeholder="Describe onset, behavior changes, potential toxin/plant exposure, stool appearance..."
            className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
          />
        </div>

        {/* Photo Inspection Upload */}
        <div>
          <span className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
            Visual Photo Check (Optional)
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handlePhotoFile(e.target.files?.[0])}
          />
          {photoDataUrl ? (
            <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <img
                src={photoDataUrl}
                alt="Uploaded animal concern for visual inspection"
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  onPhotoChange(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="absolute top-2 right-2 px-2.5 py-1.5 rounded-md bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 px-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 bg-slate-50/70 dark:bg-slate-800/30 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 text-slate-500" />
              <span>Attach photo of skin, eye, paw, wound, or posture</span>
            </button>
          )}
          {photoError && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
              {photoError}
            </p>
          )}
        </div>
      </div>

      {/* Anchored Execution Bar */}
      <div className="p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-900">
        <button
          type="button"
          onClick={onRunAssessment}
          disabled={isAssessing}
          className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Stethoscope className="w-4 h-4" />
          <span>
            {isAssessing ? "Evaluating Clinical Findings..." : "Run Health Assessment"}
          </span>
        </button>
      </div>
    </aside>
  );
}
