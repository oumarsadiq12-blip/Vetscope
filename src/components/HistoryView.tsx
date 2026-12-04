import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { SPECIES_SPECS } from "../data/speciesReference";
import type { HealthCheckRecord, TempUnit } from "../types";
import { cToF } from "../utils/vitalsEngine";
import { StatusGlyph } from "./StatusGlyph";

interface HistoryViewProps {
  records: HealthCheckRecord[];
  tempUnit: TempUnit;
  onInspectRecord: (record: HealthCheckRecord) => void;
  onDeleteRecord: (id: string) => void;
  onStartNewCheck: () => void;
}

export function HistoryView({
  records,
  tempUnit,
  onInspectRecord,
  onDeleteRecord,
  onStartNewCheck,
}: HistoryViewProps) {
  const [filterAnimal, setFilterAnimal] = useState<string>("all");

  const animalNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of records) {
      map.set(r.animalId, r.animalName);
    }
    return Array.from(map.entries());
  }, [records]);

  const filtered = useMemo(
    () =>
      filterAnimal === "all"
        ? records
        : records.filter((r) => r.animalId === filterAnimal),
    [records, filterAnimal]
  );

  // Build SVG temperature & HR trend when >= 2 checks exist in current view
  const trendPoints = useMemo(() => {
    const valid = [...filtered]
      .filter((r) => r.vitals.temperatureC !== null)
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-10);
    return valid;
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
            Health Check History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Longitudinal log of vital measurements, triage classifications, and veterinary assessments.
          </p>
        </div>

        {animalNames.length > 0 && (
          <select
            aria-label="Filter history by animal"
            value={filterAnimal}
            onChange={(e) => setFilterAnimal(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Patients ({records.length})</option>
            {animalNames.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Temperature Trend Curve (when >= 2 data points exist) */}
      {trendPoints.length >= 2 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recorded Core Temperature Trend (°{tempUnit})
            </h2>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              Last {trendPoints.length} checks
            </span>
          </div>
          {(() => {
            const vals = trendPoints.map((p) => {
              const c = p.vitals.temperatureC ?? 38.5;
              return tempUnit === "F" ? cToF(c) : c;
            });
            const minV = Math.min(...vals) - 0.5;
            const maxV = Math.max(...vals) + 0.5;
            const span = Math.max(0.5, maxV - minV);
            const w = 640;
            const h = 130;
            const padX = 28;
            const padY = 18;

            const coords = vals.map((v, i) => {
              const x =
                padX +
                (i / Math.max(1, vals.length - 1)) * (w - padX * 2);
              const y =
                h - padY - ((v - minV) / span) * (h - padY * 2);
              return { x, y, v };
            });

            const pathD = coords
              .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
              .join(" ");

            return (
              <svg
                viewBox={`0 0 ${w} ${h}`}
                className="w-full h-32"
                role="img"
                aria-label="Core temperature longitudinal trend"
              >
                <line
                  x1={padX}
                  y1={padY}
                  x2={w - padX}
                  y2={padY}
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeDasharray="3 3"
                />
                <line
                  x1={padX}
                  y1={h - padY}
                  x2={w - padX}
                  y2={h - padY}
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <path
                  d={pathD}
                  fill="none"
                  className="stroke-blue-600 dark:stroke-blue-400"
                  strokeWidth={2}
                />
                {coords.map((pt, idx) => (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={4}
                      className="fill-blue-600 dark:fill-blue-400 stroke-white dark:stroke-slate-900"
                      strokeWidth={1.5}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 8}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono"
                    >
                      {pt.v.toFixed(1)}°
                    </text>
                  </g>
                ))}
              </svg>
            );
          })()}
        </section>
      )}

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
            No Health Checks Logged Yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Completed vital sign assessments and triage reports are automatically saved here so you can monitor trends and share records with your veterinarian.
          </p>
          <button
            type="button"
            onClick={onStartNewCheck}
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
          >
            Run First Health Check
          </button>
        </div>
      ) : (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Temp / HR / RR</th>
                  <th className="py-3 px-4">Triage Classification</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filtered.map((rec) => {
                  const dateStr = new Date(rec.timestamp).toLocaleDateString(
                    undefined,
                    { month: "short", day: "numeric", year: "numeric" }
                  );
                  const tempDisplay =
                    rec.vitals.temperatureC === null
                      ? "—"
                      : tempUnit === "F"
                      ? `${cToF(rec.vitals.temperatureC)}°F`
                      : `${rec.vitals.temperatureC.toFixed(1)}°C`;

                  return (
                    <tr
                      key={rec.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-tabular text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {dateStr}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {rec.animalName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {SPECIES_SPECS[rec.species].label} · {rec.breed}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {tempDisplay} / {rec.vitals.heartRateBpm ?? "—"} bpm /{" "}
                        {rec.vitals.respiratoryRateBpm ?? "—"} rr
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {rec.assessment.urgencyLevel}
                        </div>
                        <StatusGlyph
                          status={rec.vitalsSummary.overallStatus}
                          label={rec.vitalsSummary.overallLabel}
                        />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectRecord(rec)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            Open Report
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            aria-label={`Delete record for ${rec.animalName}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
