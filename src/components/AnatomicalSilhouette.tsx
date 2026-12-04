import type { AnatomicalCheckPoint } from "../data/speciesReference";
import type { SpeciesId } from "../types";

interface AnatomicalSilhouetteProps {
  species: SpeciesId;
  points: AnatomicalCheckPoint[];
  selectedPointId: string;
  onSelectPoint: (id: string) => void;
}

function renderSilhouettePath(species: SpeciesId) {
  switch (species) {
    case "dog":
      return (
        <path
          d="M 16 32 C 14 27, 17 22, 22 22 L 26 18 L 28 24 C 33 26, 40 28, 52 29 C 64 30, 74 29, 78 33 L 89 27 L 80 37 C 81 44, 78 52, 74 58 L 76 80 L 70 80 L 68 61 L 60 61 L 58 80 L 52 80 L 54 57 C 46 57, 39 56, 36 58 L 35 80 L 29 80 L 30 56 L 26 80 L 20 80 L 23 48 C 18 45, 13 42, 12 37 C 12 34, 14 33, 16 32 Z"
          className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      );
    case "cat":
      return (
        <path
          d="M 18 32 L 19 20 L 25 25 L 30 20 L 31 27 C 37 29, 48 30, 62 32 C 70 33, 76 35, 78 40 C 83 34, 88 22, 91 20 C 92 27, 87 38, 79 44 C 78 54, 75 61, 72 66 L 73 80 L 67 80 L 66 64 C 58 63, 47 62, 38 61 L 36 80 L 30 80 L 31 58 L 27 80 L 22 80 L 23 50 C 17 47, 13 42, 14 36 C 15 34, 16 33, 18 32 Z"
          className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      );
    case "horse":
      return (
        <path
          d="M 11 36 L 20 20 L 23 14 L 26 19 C 32 23, 39 30, 44 35 C 54 34, 68 33, 80 35 C 84 36, 86 43, 86 55 L 82 56 L 81 42 C 79 49, 77 56, 75 62 L 77 86 L 71 86 L 69 64 L 62 63 L 61 86 L 55 86 L 56 59 C 47 59, 39 58, 34 57 L 34 86 L 28 86 L 29 56 L 26 86 L 21 86 L 24 49 C 20 46, 15 44, 10 41 C 9 39, 9 37, 11 36 Z"
          className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      );
    case "rabbit":
      return (
        <path
          d="M 22 39 C 18 34, 21 27, 27 27 L 31 12 L 36 13 L 34 26 L 40 13 L 44 15 L 38 29 C 46 29, 59 33, 68 41 C 77 48, 82 59, 80 69 C 83 68, 86 70, 85 74 C 84 77, 80 78, 76 76 C 72 80, 62 82, 48 82 L 26 82 C 21 82, 20 77, 25 75 L 28 73 C 23 68, 22 57, 24 49 C 20 47, 18 43, 22 39 Z"
          className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      );
    case "bird":
      return (
        <path
          d="M 32 23 C 33 17, 40 15, 46 18 C 51 20, 54 27, 56 36 C 60 45, 62 56, 60 66 L 77 84 L 70 86 L 56 70 L 53 81 L 47 81 L 49 71 C 42 70, 36 64, 34 54 C 33 45, 34 35, 34 30 L 27 29 L 32 23 Z"
          className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      );
    case "cattle":
      return (
        <path
          d="M 13 38 L 19 28 L 17 21 L 23 25 C 29 27, 36 28, 43 29 C 56 29, 71 29, 82 31 L 85 55 L 82 55 L 81 39 C 79 47, 77 56, 75 62 L 77 85 L 71 85 L 69 63 L 62 63 L 61 85 L 55 85 L 56 59 C 47 59, 38 58, 34 59 L 34 85 L 28 85 L 29 57 L 25 85 L 19 85 L 22 52 C 18 50, 14 48, 12 43 Z"
          className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      );
  }
}

export function AnatomicalSilhouette({
  species,
  points,
  selectedPointId,
  onSelectPoint,
}: AnatomicalSilhouetteProps) {
  return (
    <div className="relative bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
      <svg
        viewBox="0 0 100 96"
        className="w-full max-h-[290px] h-auto select-none"
        role="img"
        aria-label={`${species} anatomical examination landmarks`}
      >
        {/* Subtle coordinate calibration grid */}
        <defs>
          <pattern
            id="vet-grid"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              className="stroke-slate-200/60 dark:stroke-slate-800/70"
              strokeWidth="0.3"
            />
          </pattern>
        </defs>
        <rect width="100" height="96" fill="url(#vet-grid)" rx="3" />

        {renderSilhouettePath(species)}

        {points.map((pt, idx) => {
          const active = pt.id === selectedPointId;
          return (
            <g
              key={pt.id}
              onClick={() => onSelectPoint(pt.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${pt.label}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectPoint(pt.id);
                }
              }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 5.2 : 4}
                className={
                  active
                    ? "fill-blue-600 stroke-white dark:stroke-slate-900"
                    : "fill-white dark:fill-slate-900 stroke-blue-600 dark:stroke-blue-400 hover:fill-blue-50"
                }
                strokeWidth={1.2}
              />
              <text
                x={pt.x}
                y={pt.y + 0.4}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`text-[3.6px] font-mono font-bold pointer-events-none ${
                  active
                    ? "fill-white"
                    : "fill-blue-700 dark:fill-blue-300"
                }`}
              >
                {idx + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
