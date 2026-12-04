export type SpeciesId = "dog" | "cat" | "horse" | "rabbit" | "bird" | "cattle";

export type TempUnit = "C" | "F";
export type WeightUnit = "kg" | "lbs";

export type MucousMembraneStatus =
  | "pink_moist"
  | "pale"
  | "brick_red"
  | "cyanotic"
  | "icteric"
  | "not_checked";

export type HydrationStatus =
  | "normal_lt1s"
  | "mild_1_2s"
  | "delayed_gt2s"
  | "not_checked";

export type VitalStatusLevel = "normal" | "borderline" | "critical" | "unknown";

export interface AnimalProfile {
  id: string;
  name: string;
  species: SpeciesId;
  breed: string;
  ageYears: number;
  weightKg: number;
  sex: "Male (Intact)" | "Male (Neutered)" | "Female (Intact)" | "Female (Spayed)" | "Unknown";
  notes?: string;
  avatarUrl?: string;
}

export interface VitalsInput {
  temperatureC: number | null;
  heartRateBpm: number | null;
  respiratoryRateBpm: number | null;
  crtSeconds: number | null;
  mucousMembranes: MucousMembraneStatus;
  hydration: HydrationStatus;
  bodyConditionScore: number; // 1 to 9
}

export interface VitalMetricEval {
  key: string;
  label: string;
  valueDisplay: string;
  unit: string;
  normalRangeDisplay: string;
  status: VitalStatusLevel;
  statusLabel: string;
  normalizedPosition: number; // 0..100 where 30..70 represents normal band
  note: string;
}

export interface VitalsEvaluationSummary {
  overallStatus: VitalStatusLevel;
  overallLabel: string;
  metrics: VitalMetricEval[];
  abnormalCount: number;
}

export type UrgencyTier =
  | "Routine Monitoring"
  | "Schedule Vet Visit (24-48h)"
  | "Urgent Same-Day Care"
  | "Emergency - Immediate Vet Attention";

export interface DifferentialItem {
  condition: string;
  likelihood: "Primary Consideration" | "Secondary Possibility" | "Rule Out" | string;
  rationale: string;
  supportingSigns: string[];
}

export interface HealthAssessmentResult {
  urgencyLevel: UrgencyTier | string;
  urgencySummary: string;
  vitalsInterpretation: string;
  visualObservations: string;
  differentialConsiderations: DifferentialItem[];
  safeImmediateCare: string[];
  contraindications: string[];
  redFlags: string[];
  vetQuestions: string[];
  disclaimer: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface HealthCheckRecord {
  id: string;
  animalId: string;
  animalName: string;
  species: SpeciesId;
  breed: string;
  timestamp: number;
  vitals: VitalsInput;
  vitalsSummary: VitalsEvaluationSummary;
  symptoms: string[];
  duration: string;
  appetite: string;
  clinicalNotes: string;
  hasPhoto: boolean;
  assessment: HealthAssessmentResult;
}
