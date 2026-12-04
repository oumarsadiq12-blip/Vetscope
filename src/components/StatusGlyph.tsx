import type { VitalStatusLevel } from "../types";

interface StatusGlyphProps {
  status: VitalStatusLevel;
  label: string;
  className?: string;
}

export function StatusGlyph({ status, label, className = "" }: StatusGlyphProps) {
  const styles: Record<VitalStatusLevel, { color: string; glyph: string }> = {
    normal: {
      color: "text-emerald-700 dark:text-emerald-400",
      glyph: "●",
    },
    borderline: {
      color: "text-amber-700 dark:text-amber-400",
      glyph: "▲",
    },
    critical: {
      color: "text-rose-700 dark:text-rose-400",
      glyph: "✖",
    },
    unknown: {
      color: "text-slate-500 dark:text-slate-400",
      glyph: "○",
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium font-mono-tabular whitespace-nowrap ${current.color} ${className}`}
    >
      <span aria-hidden="true" className="text-[10px] leading-none">
        {current.glyph}
      </span>
      <span>{label}</span>
    </span>
  );
}
