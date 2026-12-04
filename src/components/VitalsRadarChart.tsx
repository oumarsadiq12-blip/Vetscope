import type { VitalsEvaluationSummary } from "../types";
import { StatusGlyph } from "./StatusGlyph";

interface VitalsRadarChartProps {
  evaluation: VitalsEvaluationSummary;
  bodyConditionScore: number;
}

export function VitalsRadarChart({
  evaluation,
  bodyConditionScore,
}: VitalsRadarChartProps) {
  const temp = evaluation.metrics[0];
  const hr = evaluation.metrics[1];
  const rr = evaluation.metrics[2];
  const perf = evaluation.metrics[3];

  // Map BCS 1..9 onto 0..100 scale where 4..5 is ideal center (50)
  const bcsNormalized = Math.max(
    8,
    Math.min(92, ((bodyConditionScore - 1) / 8) * 100)
  );
  const bcsStatus =
    bodyConditionScore >= 4 && bodyConditionScore <= 6
      ? "normal"
      : bodyConditionScore === 3 || bodyConditionScore === 7
      ? "borderline"
      : "critical";

  const axes = [
    { label: "TEMP", pos: temp.normalizedPosition, status: temp.status },
    { label: "HR", pos: hr.normalizedPosition, status: hr.status },
    { label: "RESP", pos: rr.normalizedPosition, status: rr.status },
    { label: "CRT", pos: perf.normalizedPosition, status: perf.status },
    { label: "BCS", pos: bcsNormalized, status: bcsStatus },
  ];

  const cx = 110;
  const cy = 104;
  const maxR = 68;

  const getPoint = (index: number, radiusFraction: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length;
    const r = maxR * radiusFraction;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const ringFractions = [0.3, 0.55, 0.8, 1.0];
  const idealInner = axes.map((_, i) => getPoint(i, 0.35));
  const idealOuter = axes.map((_, i) => getPoint(i, 0.72));

  // Convert normalized 0..100 position into radial distance 0.25..0.98
  const patientPoints = axes.map((a, i) => {
    const frac = 0.2 + (a.pos / 100) * 0.78;
    return getPoint(i, frac);
  });

  const toPath = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
    " Z";

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      {/* Left: Polygonal Calibration Radar */}
      <div className="md:col-span-5 flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 220 208"
          className="w-full max-w-[230px] h-auto"
          role="img"
          aria-label="Five-axis vital signs calibration chart"
        >
          {/* Concentric grid polygons */}
          {ringFractions.map((frac, idx) => (
            <polygon
              key={idx}
              points={axes
                .map((_, i) => {
                  const p = getPoint(i, frac);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(" ")}
              fill="none"
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth={1}
            />
          ))}

          {/* Radial spoke axes */}
          {axes.map((_, i) => {
            const outer = getPoint(i, 1.0);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth={1}
              />
            );
          })}

          {/* Reference healthy band ring (between 0.35 and 0.72) */}
          <path
            d={`${toPath(idealOuter)} ${toPath([...idealInner].reverse())}`}
            fillRule="evenodd"
            className="fill-emerald-500/10 stroke-emerald-500/35"
            strokeWidth={1}
            strokeDasharray="3 3"
          />

          {/* Current patient polygon */}
          <path
            d={toPath(patientPoints)}
            className={
              evaluation.overallStatus === "critical"
                ? "fill-rose-500/15 stroke-rose-600 dark:stroke-rose-400"
                : evaluation.overallStatus === "borderline"
                ? "fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400"
                : "fill-blue-600/15 stroke-blue-600 dark:stroke-blue-400"
            }
            strokeWidth={2}
          />

          {/* Axis vertices & labels */}
          {axes.map((a, i) => {
            const pt = patientPoints[i];
            const labelPt = getPoint(i, 1.2);
            const dotClass =
              a.status === "critical"
                ? "fill-rose-600 dark:fill-rose-400"
                : a.status === "borderline"
                ? "fill-amber-600 dark:fill-amber-400"
                : a.status === "unknown"
                ? "fill-slate-400"
                : "fill-blue-600 dark:fill-blue-400";

            return (
              <g key={a.label}>
                <circle cx={pt.x} cy={pt.y} r={3.5} className={dotClass} />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono font-medium"
                >
                  {a.label}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 inline-block border border-dashed border-emerald-600/60 bg-emerald-500/15" />
            Healthy Band
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 inline-block border border-blue-600 bg-blue-600/20" />
            Patient Reading
          </span>
        </div>
      </div>

      {/* Right: Calibrated Range Bars */}
      <div className="md:col-span-7 space-y-4">
        {evaluation.metrics.map((metric) => (
          <div key={metric.key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {metric.label}
                </span>
                <span className="text-[11px] font-mono-tabular text-slate-400 dark:text-slate-500 truncate">
                  Ref {metric.normalRangeDisplay} {metric.unit}
                </span>
              </div>
              <StatusGlyph status={metric.status} label={metric.statusLabel} />
            </div>

            {/* Linear calibration rail: [0..30] low, [30..70] normal band, [70..100] high */}
            <div className="relative h-2.5 rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200/80 dark:border-slate-700/80">
              <div
                className="absolute inset-y-0 bg-emerald-500/20 dark:bg-emerald-400/20 border-x border-emerald-500/40"
                style={{ left: "30%", width: "40%" }}
              />
              {metric.status !== "unknown" && (
                <div
                  className={`absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-xs transition-all duration-200 ${
                    metric.status === "critical"
                      ? "bg-rose-600 dark:bg-rose-400"
                      : metric.status === "borderline"
                      ? "bg-amber-600 dark:bg-amber-400"
                      : "bg-blue-600 dark:bg-blue-400"
                  }`}
                  style={{ left: `${metric.normalizedPosition}%` }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
