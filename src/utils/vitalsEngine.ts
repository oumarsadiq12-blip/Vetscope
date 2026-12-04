import { SPECIES_SPECS, type VitalRangeSpec } from "../data/speciesReference";
import type {
  SpeciesId,
  TempUnit,
  VitalMetricEval,
  VitalStatusLevel,
  VitalsEvaluationSummary,
  VitalsInput,
} from "../types";

export function cToF(c: number): number {
  return Number(((c * 9) / 5 + 32).toFixed(1));
}

export function fToC(f: number): number {
  return Number((((f - 32) * 5) / 9).toFixed(1));
}

export function kgToLbs(kg: number): number {
  return Number((kg * 2.20462).toFixed(1));
}

export function lbsToKg(lbs: number): number {
  return Number((lbs / 2.20462).toFixed(2));
}

function evaluateRangeMetric(
  value: number | null,
  spec: VitalRangeSpec,
  formatVal: (v: number) => string,
  unit: string,
  key: string,
  label: string
): VitalMetricEval {
  const rangeDisplay = `${formatVal(spec.minNormal)}–${formatVal(spec.maxNormal)}`;
  if (value === null || Number.isNaN(value)) {
    return {
      key,
      label,
      valueDisplay: "—",
      unit,
      normalRangeDisplay: rangeDisplay,
      status: "unknown",
      statusLabel: "Not Recorded",
      normalizedPosition: 50,
      note: `Reference band: ${rangeDisplay} ${unit}`,
    };
  }

  // Map value so [minNormal..maxNormal] occupies [30..70] on a 0..100 bar
  let normalizedPosition = 50;
  if (value < spec.minNormal) {
    const span = Math.max(0.001, spec.minNormal - spec.absMin);
    const ratio = Math.max(0, Math.min(1, (value - spec.absMin) / span));
    normalizedPosition = ratio * 30;
  } else if (value > spec.maxNormal) {
    const span = Math.max(0.001, spec.absMax - spec.maxNormal);
    const ratio = Math.max(0, Math.min(1, (value - spec.maxNormal) / span));
    normalizedPosition = 70 + ratio * 30;
  } else {
    const span = Math.max(0.001, spec.maxNormal - spec.minNormal);
    normalizedPosition = 30 + ((value - spec.minNormal) / span) * 40;
  }

  let status: VitalStatusLevel = "normal";
  let statusLabel = "Nominal";
  let note = `Within healthy ${rangeDisplay} ${unit} reference band.`;

  if (value < spec.minCritical || value > spec.maxCritical) {
    status = "critical";
    statusLabel = value < spec.minCritical ? "Critically Low" : "Critically High";
    note =
      value < spec.minCritical
        ? `Markedly below ${formatVal(spec.minCritical)} ${unit} critical threshold.`
        : `Markedly above ${formatVal(spec.maxCritical)} ${unit} critical threshold.`;
  } else if (value < spec.minNormal || value > spec.maxNormal) {
    status = "borderline";
    statusLabel = value < spec.minNormal ? "Below Normal" : "Elevated";
    note =
      value < spec.minNormal
        ? `Below reference minimum (${formatVal(spec.minNormal)} ${unit}).`
        : `Above reference maximum (${formatVal(spec.maxNormal)} ${unit}).`;
  }

  return {
    key,
    label,
    valueDisplay: formatVal(value),
    unit,
    normalRangeDisplay: rangeDisplay,
    status,
    statusLabel,
    normalizedPosition: Math.max(2, Math.min(98, normalizedPosition)),
    note,
  };
}

export function evaluateVitals(
  species: SpeciesId,
  weightKg: number,
  vitals: VitalsInput,
  tempUnit: TempUnit
): VitalsEvaluationSummary {
  const spec = SPECIES_SPECS[species];
  const hrSpec = spec.heartRateBpm(weightKg || spec.defaultWeightKg);

  const tempEval = evaluateRangeMetric(
    vitals.temperatureC,
    spec.temperatureC,
    (c) => (tempUnit === "F" ? cToF(c).toFixed(1) : c.toFixed(1)),
    tempUnit === "F" ? "°F" : "°C",
    "temperature",
    "Core Temp"
  );

  const hrEval = evaluateRangeMetric(
    vitals.heartRateBpm,
    hrSpec,
    (v) => String(Math.round(v)),
    "bpm",
    "heartRate",
    "Heart Rate"
  );

  const rrEval = evaluateRangeMetric(
    vitals.respiratoryRateBpm,
    spec.respiratoryRateBpm,
    (v) => String(Math.round(v)),
    "br/min",
    "respiratoryRate",
    "Resp Rate"
  );

  // Perfusion & Hydration combined metric for 4-card calibration strip
  let perfusionStatus: VitalStatusLevel = "normal";
  let perfusionLabel = "Nominal";
  let perfusionPos = 50;
  let perfusionNote = "Pink moist gums, rapid CRT, normal skin elasticity.";

  if (
    vitals.mucousMembranes === "cyanotic" ||
    vitals.mucousMembranes === "brick_red" ||
    vitals.mucousMembranes === "pale" ||
    vitals.mucousMembranes === "icteric" ||
    (vitals.crtSeconds !== null && vitals.crtSeconds > 2.5) ||
    vitals.hydration === "delayed_gt2s"
  ) {
    perfusionStatus =
      vitals.mucousMembranes === "cyanotic" ||
      vitals.mucousMembranes === "pale" ||
      (vitals.crtSeconds !== null && vitals.crtSeconds >= 3.0)
        ? "critical"
        : "borderline";
    perfusionLabel = perfusionStatus === "critical" ? "Impaired" : "Monitor";
    perfusionPos = perfusionStatus === "critical" ? 90 : 78;
    perfusionNote = "Altered mucosal perfusion, prolonged CRT, or delayed skin turgor.";
  } else if (
    (vitals.crtSeconds !== null && vitals.crtSeconds > spec.crtMaxNormalSec) ||
    vitals.hydration === "mild_1_2s"
  ) {
    perfusionStatus = "borderline";
    perfusionLabel = "Mild Delay";
    perfusionPos = 74;
    perfusionNote = "Mild dehydration or slightly prolonged capillary refill time.";
  } else if (
    vitals.mucousMembranes === "not_checked" &&
    vitals.crtSeconds === null &&
    vitals.hydration === "not_checked"
  ) {
    perfusionStatus = "unknown";
    perfusionLabel = "Not Checked";
    perfusionPos = 50;
    perfusionNote = "Check gum color, capillary refill time, and skin turgor.";
  }

  const perfusionEval: VitalMetricEval = {
    key: "perfusion",
    label: "Perfusion / CRT",
    valueDisplay:
      vitals.crtSeconds !== null ? `${vitals.crtSeconds.toFixed(1)}` : "—",
    unit: vitals.crtSeconds !== null ? "sec" : "",
    normalRangeDisplay: `< ${spec.crtMaxNormalSec.toFixed(1)}`,
    status: perfusionStatus,
    statusLabel: perfusionLabel,
    normalizedPosition: perfusionPos,
    note: perfusionNote,
  };

  const metrics = [tempEval, hrEval, rrEval, perfusionEval];
  const criticalCount = metrics.filter((m) => m.status === "critical").length;
  const borderlineCount = metrics.filter((m) => m.status === "borderline").length;

  let overallStatus: VitalStatusLevel = "normal";
  let overallLabel = "All Recorded Vitals Nominal";

  if (criticalCount > 0) {
    overallStatus = "critical";
    overallLabel = `${criticalCount} Critical Vital Deviation${criticalCount > 1 ? "s" : ""}`;
  } else if (borderlineCount > 0) {
    overallStatus = "borderline";
    overallLabel = `${borderlineCount} Borderline Vital Reading${borderlineCount > 1 ? "s" : ""}`;
  } else if (metrics.every((m) => m.status === "unknown")) {
    overallStatus = "unknown";
    overallLabel = "Awaiting Vital Inputs";
  }

  return {
    overallStatus,
    overallLabel,
    metrics,
    abnormalCount: criticalCount + borderlineCount,
  };
}

export function formatVitalsSummaryForAI(
  evalSummary: VitalsEvaluationSummary,
  tempUnit: TempUnit
): string {
  return evalSummary.metrics
    .map(
      (m) =>
        `- ${m.label}: ${m.valueDisplay} ${m.unit} (Reference: ${m.normalRangeDisplay} ${m.unit || (m.key === "temperature" ? `°${tempUnit}` : "")}) -> ${m.statusLabel}`
    )
    .join("\n");
}
