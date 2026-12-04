import type {
  AnimalProfile,
  ChatMessage,
  HealthAssessmentResult,
  VitalsInput,
} from "../types";

export interface AssessHealthPayload {
  animalProfile: AnimalProfile;
  vitals: VitalsInput;
  vitalsSummaryText: string;
  symptoms: string[];
  duration: string;
  appetite: string;
  clinicalNotes: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export async function assessAnimalHealth(
  payload: AssessHealthPayload
): Promise<HealthAssessmentResult> {
  const res = await fetch("/api/assess-health", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "Unable to complete animal health assessment."
    );
  }
  return data as HealthAssessmentResult;
}

export async function sendTriageFollowUp(params: {
  contextSummary: string;
  history: ChatMessage[];
  question: string;
}): Promise<string> {
  const res = await fetch("/api/triage-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contextSummary: params.contextSummary,
      history: params.history.map((m) => ({ role: m.role, content: m.content })),
      question: params.question,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "Unable to get follow-up guidance right now."
    );
  }
  return typeof data.reply === "string" ? data.reply : "";
}
