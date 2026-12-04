import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileText,
  Printer,
  Send,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import { SPECIES_SPECS } from "../data/speciesReference";
import type {
  AnimalProfile,
  ChatMessage,
  HealthAssessmentResult,
  VitalsEvaluationSummary,
} from "../types";
import { StatusGlyph } from "./StatusGlyph";
import { VitalsRadarChart } from "./VitalsRadarChart";

interface AssessmentReportViewProps {
  patient: AnimalProfile;
  vitalsEval: VitalsEvaluationSummary;
  bodyConditionScore: number;
  selectedSymptoms: string[];
  assessment: HealthAssessmentResult | null;
  isAssessing: boolean;
  error: string | null;
  chatMessages: ChatMessage[];
  isSendingChat: boolean;
  onSendChat: (question: string) => void;
  onRunAssessment: () => void;
  onLoadPreset: (presetId: string) => void;
}

function getUrgencyStyle(urgency: string): {
  surface: string;
  text: string;
  badgeText: string;
  icon: "ok" | "warn" | "urgent" | "emergency";
} {
  const lower = urgency.toLowerCase();
  if (lower.includes("emergency")) {
    return {
      surface:
        "bg-rose-50/90 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800",
      text: "text-rose-900 dark:text-rose-200",
      badgeText: "✖ Immediate Emergency Care",
      icon: "emergency",
    };
  }
  if (lower.includes("urgent")) {
    return {
      surface:
        "bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800",
      text: "text-amber-900 dark:text-amber-200",
      badgeText: "▲ Urgent Same-Day Evaluation",
      icon: "urgent",
    };
  }
  if (lower.includes("schedule")) {
    return {
      surface:
        "bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800",
      text: "text-blue-900 dark:text-blue-200",
      badgeText: "● Veterinary Appointment (24–48h)",
      icon: "warn",
    };
  }
  return {
    surface:
      "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800",
    text: "text-emerald-900 dark:text-emerald-200",
    badgeText: "● Routine Home Monitoring",
    icon: "ok",
  };
}

export function AssessmentReportView({
  patient,
  vitalsEval,
  bodyConditionScore,
  selectedSymptoms,
  assessment,
  isAssessing,
  error,
  chatMessages,
  isSendingChat,
  onSendChat,
  onRunAssessment,
  onLoadPreset,
}: AssessmentReportViewProps) {
  const [questionInput, setQuestionInput] = useState("");
  const [copiedSummary, setCopiedSummary] = useState(false);

  const spec = SPECIES_SPECS[patient.species];

  const handleCopySummary = async () => {
    if (!assessment) return;
    const text = [
      `VETSCOPE CLINICAL TRIAGE SUMMARY`,
      `Patient: ${patient.name} (${spec.label} · ${patient.breed} · ${patient.ageYears} yrs · ${patient.weightKg} kg)`,
      `Urgency: ${assessment.urgencyLevel}`,
      `Summary: ${assessment.urgencySummary}`,
      ``,
      `VITAL SIGNS:`,
      ...vitalsEval.metrics.map(
        (m) =>
          `- ${m.label}: ${m.valueDisplay} ${m.unit} (Ref ${m.normalRangeDisplay} ${m.unit}) [${m.statusLabel}]`
      ),
      ``,
      `SYMPTOMS: ${selectedSymptoms.length > 0 ? selectedSymptoms.join(", ") : "None reported"}`,
      ``,
      `VITALS INTERPRETATION: ${assessment.vitalsInterpretation}`,
      `DIFFERENTIAL CONSIDERATIONS:`,
      ...assessment.differentialConsiderations.map(
        (d) => `- ${d.condition} (${d.likelihood}): ${d.rationale}`
      ),
      ``,
      `SAFE IMMEDIATE CARE:`,
      ...assessment.safeImmediateCare.map((c) => `- ${c}`),
      ``,
      `QUESTIONS FOR VETERINARIAN:`,
      ...assessment.vetQuestions.map((q) => `- ${q}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard blocked in sandbox fallback ignored cleanly
    }
  };

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || isSendingChat) return;
    onSendChat(trimmed);
    setQuestionInput("");
  };

  return (
    <div className="space-y-6">
      {/* 4-Column Live Vital Calibration Strip */}
      <section aria-label="Live vital sign calibration">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {patient.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{spec.scientificGroup} Reference Calibration</span>
          </div>
          <StatusGlyph
            status={vitalsEval.overallStatus}
            label={vitalsEval.overallLabel}
          />
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {vitalsEval.metrics.map((metric) => (
            <div
              key={metric.key}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {metric.label}
                </span>
                <StatusGlyph status={metric.status} label={metric.statusLabel} />
              </div>
              <div className="flex items-baseline">
                <span className="text-2xl font-display font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
                  {metric.valueDisplay}
                </span>
                {metric.unit && (
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500 ml-1.5">
                    {metric.unit}
                  </span>
                )}
              </div>
              <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 mt-1">
                Ref {metric.normalRangeDisplay} {metric.unit}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Physiological Radar & Calibration Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Physiological Baseline Envelope
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time deviation plot normalized to {spec.label.toLowerCase()} clinical thresholds
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            BCS {bodyConditionScore}/9
          </span>
        </div>

        <VitalsRadarChart
          evaluation={vitalsEval}
          bodyConditionScore={bodyConditionScore}
        />
      </section>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-rose-900 dark:text-rose-200">
              Assessment Could Not Be Completed
            </div>
            <p className="text-xs text-rose-800 dark:text-rose-300 mt-1">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Loading Skeleton State */}
      {isAssessing && (
        <section
          aria-busy="true"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center gap-3">
            <Stethoscope className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-pulse" />
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Synthesizing {spec.label.toLowerCase()} vitals, symptoms, and visual indicators...
            </div>
          </div>
          <div className="space-y-3 animate-pulse">
            <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-lg" />
              <div className="h-24 bg-slate-100 dark:bg-slate-800 rounded-lg" />
            </div>
            <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-lg" />
          </div>
        </section>
      )}

      {/* Ready / Pre-Assessment Clinical Overview */}
      {!assessment && !isAssessing && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-5 relative min-h-[210px] bg-slate-100 dark:bg-slate-800">
              <img
                src="/src/assets/images/vet_clinic_exam_1796383025801.jpg"
                alt="Veterinarian examining a calm golden retriever on a clinical table"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Clinical Triage Ready · {spec.label} Protocol
                </div>
                <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100 text-balance">
                  Record vitals, select signs, or attach a photo to run a structured health check
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  VetScope evaluates physiological measurements against {spec.label.toLowerCase()} reference bands, checks for species-critical red flags, and prepares actionable home-care and veterinary questions.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Priority {spec.label} Red-Flag Thresholds
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {spec.speciesSpecificAlerts.map((alert) => (
                    <li key={alert} className="flex items-start gap-2">
                      <span className="text-amber-600 dark:text-amber-400 font-mono mt-0.5">
                        ▲
                      </span>
                      <span>{alert}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onRunAssessment}
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Run Health Assessment
                </button>
                <button
                  type="button"
                  onClick={() => onLoadPreset("preset-canine-fever")}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  Try Fever Case Example
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Populated Triage Assessment Report */}
      {assessment && !isAssessing && (
        <div className="space-y-6">
          {/* Urgency Classification Banner */}
          {(() => {
            const u = getUrgencyStyle(assessment.urgencyLevel);
            return (
              <section
                className={`border rounded-xl p-5 space-y-3 ${u.surface}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className={`text-xs font-mono font-semibold ${u.text}`}>
                    {u.badgeText}
                  </div>
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="px-3 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="w-3.5 h-3.5" />
                          <span>Copy Vet Summary</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                <h2 className={`text-xl font-display font-bold ${u.text}`}>
                  {assessment.urgencyLevel}
                </h2>
                <p className={`text-sm leading-relaxed ${u.text}`}>
                  {assessment.urgencySummary}
                </p>
              </section>
            );
          })()}

          {/* Vitals & Visual Findings */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Clinical Vitals Interpretation
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {assessment.vitalsInterpretation}
              </p>
            </div>
            <div className="space-y-2 md:border-l md:border-slate-100 md:dark:border-slate-800 md:pl-6">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Visual Media Observations
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {assessment.visualObservations}
              </p>
            </div>
          </section>

          {/* Differential Considerations */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Differential Considerations
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Plausible conditions consistent with recorded findings (requires veterinary exam to confirm)
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {assessment.differentialConsiderations.map((diff, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {diff.condition}
                    </h4>
                    <span className="text-xs font-mono text-blue-700 dark:text-blue-400 font-medium">
                      {diff.likelihood}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {diff.rationale}
                  </p>
                  {diff.supportingSigns.length > 0 && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Aligned signs:{" "}
                      </span>
                      {diff.supportingSigns.join(" · ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Immediate Care & Safety Boundaries */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3>Safe Immediate Care</h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {assessment.safeImmediateCare.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-xs font-mono text-slate-400 mt-1">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                <h3>Do Not Do (Contraindications)</h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {assessment.contraindications.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-rose-600 dark:text-rose-400 font-mono text-xs mt-1">
                      ✖
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Red Flags & Vet Questions */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h3>Emergency Escalation Triggers</h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {assessment.redFlags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-amber-600 dark:text-amber-400 font-mono text-xs mt-1">
                      ▲
                    </span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3>Questions for Your Veterinarian</h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {assessment.vetQuestions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-blue-600 dark:text-blue-400 font-mono text-xs mt-1">
                      ?
                    </span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Interactive Follow-Up Veterinary Q&A */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 print:hidden">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Follow-Up Clinical Clarification
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Ask specific questions about {patient.name}&apos;s vitals, monitoring steps, or clinic preparation
              </p>
            </div>

            {chatMessages.length > 0 && (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg p-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-blue-50 dark:bg-blue-950/40 text-slate-900 dark:text-slate-100 ml-8"
                        : "bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 mr-4"
                    }`}
                  >
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {msg.role === "user" ? "You" : "VetScope Guidance"}
                    </div>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmitChat} className="flex items-center gap-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder={`Ask a follow-up question about ${patient.name}...`}
                className="flex-1 min-w-0 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                disabled={isSendingChat || !questionInput.trim()}
                className="h-10 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingChat ? "Sending..." : "Ask"}</span>
              </button>
            </form>
          </section>

          {/* Clinical Disclaimer */}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-1">
            {assessment.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
