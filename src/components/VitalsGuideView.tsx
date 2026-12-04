import { useState } from "react";
import { SPECIES_SPECS } from "../data/speciesReference";
import type { SpeciesId, TempUnit } from "../types";
import { cToF } from "../utils/vitalsEngine";
import { AnatomicalSilhouette } from "./AnatomicalSilhouette";

interface VitalsGuideViewProps {
  initialSpecies: SpeciesId;
  tempUnit: TempUnit;
  onStartCheckForSpecies: (species: SpeciesId) => void;
}

export function VitalsGuideView({
  initialSpecies,
  tempUnit,
  onStartCheckForSpecies,
}: VitalsGuideViewProps) {
  const [selectedSpecies, setSelectedSpecies] =
    useState<SpeciesId>(initialSpecies);
  const spec = SPECIES_SPECS[selectedSpecies];
  const [selectedPointId, setSelectedPointId] = useState<string>(
    spec.anatomicalPoints[0]?.id ?? ""
  );

  const handleSpeciesChange = (sp: SpeciesId) => {
    setSelectedSpecies(sp);
    setSelectedPointId(SPECIES_SPECS[sp].anatomicalPoints[0]?.id ?? "");
  };

  const activePoint =
    spec.anatomicalPoints.find((p) => p.id === selectedPointId) ??
    spec.anatomicalPoints[0];

  const formatTempRange = (sp: SpeciesId) => {
    const t = SPECIES_SPECS[sp].temperatureC;
    return tempUnit === "F"
      ? `${cToF(t.minNormal)}–${cToF(t.maxNormal)} °F`
      : `${t.minNormal.toFixed(1)}–${t.maxNormal.toFixed(1)} °C`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100 text-balance">
            Species Physical Exam &amp; Vital Reference Guide
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select an animal species to inspect anatomical examination points and physiological baseline ranges.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartCheckForSpecies(selectedSpecies)}
          className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          Check {spec.label} Vitals
        </button>
      </div>

      {/* Species Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {(["dog", "cat", "horse", "rabbit", "bird", "cattle"] as SpeciesId[]).map(
          (sp) => {
            const active = selectedSpecies === sp;
            return (
              <button
                key={sp}
                type="button"
                onClick={() => handleSpeciesChange(sp)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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

      {/* Interactive Anatomical Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {spec.label} ({spec.scientificGroup}) Exam Landmarks
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click numbered markers
            </span>
          </div>
          <AnatomicalSilhouette
            species={selectedSpecies}
            points={spec.anatomicalPoints}
            selectedPointId={activePoint?.id ?? ""}
            onSelectPoint={setSelectedPointId}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {spec.anatomicalPoints.map((pt, idx) => {
                const active = pt.id === activePoint?.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedPointId(pt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? "bg-blue-700 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {idx + 1}. {pt.label}
                  </button>
                );
              })}
            </div>

            {activePoint && (
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2">
                <div className="text-xs font-mono text-blue-700 dark:text-blue-400 font-medium">
                  Anatomical Landmark: {activePoint.location}
                </div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  {activePoint.label}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePoint.technique}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Field Examination Checklist
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {spec.examChecklist.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-xs font-mono text-slate-400 mt-1">
                    0{i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Cross-Species Physiological Reference Matrix */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Cross-Species Resting Reference Ranges
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Species</th>
                <th className="py-3 px-4">Core Temperature</th>
                <th className="py-3 px-4">Resting Heart Rate</th>
                <th className="py-3 px-4">Resting Resp Rate</th>
                <th className="py-3 px-4">Capillary Refill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {(["dog", "cat", "horse", "rabbit", "bird", "cattle"] as SpeciesId[]).map(
                (sp) => {
                  const s = SPECIES_SPECS[sp];
                  const hr = s.heartRateBpm(s.defaultWeightKg);
                  const isSelected = sp === selectedSpecies;
                  return (
                    <tr
                      key={sp}
                      onClick={() => handleSpeciesChange(sp)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-blue-50/70 dark:bg-blue-950/30"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {s.label}{" "}
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                          · {s.scientificGroup}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatTempRange(sp)}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {hr.minNormal}–{hr.maxNormal} bpm
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {s.respiratoryRateBpm.minNormal}–{s.respiratoryRateBpm.maxNormal} br/min
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        &lt; {s.crtMaxNormalSec.toFixed(1)} s
                      </td>
                    </tr>
                  );
                }
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
