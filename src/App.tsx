import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  ClipboardList,
  Moon,
  PawPrint,
  Sun,
} from "lucide-react";
import { AssessmentReportView } from "./components/AssessmentReportView";
import { HistoryView } from "./components/HistoryView";
import { IntakeConsole } from "./components/IntakeConsole";
import { PatientModal } from "./components/PatientModal";
import { PatientsView } from "./components/PatientsView";
import { VitalsGuideView } from "./components/VitalsGuideView";
import {
  CLINICAL_CASE_PRESETS,
  DEFAULT_PATIENTS,
  SPECIES_SPECS,
  getDefaultVitalsForSpecies,
} from "./data/speciesReference";
import type {
  AnimalProfile,
  ChatMessage,
  HealthAssessmentResult,
  HealthCheckRecord,
  SpeciesId,
  TempUnit,
  VitalsInput,
  WeightUnit,
} from "./types";
import { assessAnimalHealth, sendTriageFollowUp } from "./utils/api";
import { evaluateVitals, formatVitalsSummaryForAI } from "./utils/vitalsEngine";

type AppDestination = "check" | "guide" | "history" | "patients";

const STORAGE_PATIENTS_KEY = "vetscope_patients_v1";
const STORAGE_HISTORY_KEY = "vetscope_history_v1";
const STORAGE_PREFS_KEY = "vetscope_prefs_v1";

function loadInitialPatients(): AnimalProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_PATIENTS_KEY);
    if (!raw) return DEFAULT_PATIENTS;
    const parsed = JSON.parse(raw) as AnimalProfile[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_PATIENTS;
  } catch {
    return DEFAULT_PATIENTS;
  }
}

function loadInitialHistory(): HealthCheckRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HealthCheckRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialPrefs(): {
  tempUnit: TempUnit;
  weightUnit: WeightUnit;
  darkMode: boolean;
} {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return { tempUnit: "C", weightUnit: "kg", darkMode: false };
    const parsed = JSON.parse(raw);
    return {
      tempUnit: parsed.tempUnit === "F" ? "F" : "C",
      weightUnit: parsed.weightUnit === "lbs" ? "lbs" : "kg",
      darkMode: Boolean(parsed.darkMode),
    };
  } catch {
    return { tempUnit: "C", weightUnit: "kg", darkMode: false };
  }
}

export default function App() {
  const [patients, setPatients] = useState<AnimalProfile[]>(loadInitialPatients);
  const [activePatientId, setActivePatientId] = useState<string>(
    () => loadInitialPatients()[0]?.id ?? DEFAULT_PATIENTS[0].id
  );
  const [historyRecords, setHistoryRecords] =
    useState<HealthCheckRecord[]>(loadInitialHistory);

  const initialPrefs = useMemo(loadInitialPrefs, []);
  const [tempUnit, setTempUnit] = useState<TempUnit>(initialPrefs.tempUnit);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    initialPrefs.weightUnit
  );
  const [darkMode, setDarkMode] = useState<boolean>(initialPrefs.darkMode);

  const [destination, setDestination] = useState<AppDestination>("check");
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activePatientId) ?? patients[0],
    [patients, activePatientId]
  );

  // Active Intake State
  const [vitals, setVitals] = useState<VitalsInput>(() =>
    getDefaultVitalsForSpecies(
      activePatient.species,
      activePatient.weightKg
    )
  );
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [duration, setDuration] = useState<string>("Under 12 hours");
  const [appetite, setAppetite] = useState<string>(
    "Normal food & water intake"
  );
  const [clinicalNotes, setClinicalNotes] = useState<string>("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoMimeType, setPhotoMimeType] = useState<string>("image/jpeg");

  // Assessment Output & Chat State
  const [assessment, setAssessment] = useState<HealthAssessmentResult | null>(
    null
  );
  const [isAssessing, setIsAssessing] = useState<boolean>(false);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState<boolean>(false);

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PATIENTS_KEY, JSON.stringify(patients));
    } catch {
      // Ignore quota errors
    }
  }, [patients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyRecords));
    } catch {
      // Ignore quota errors
    }
  }, [historyRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({ tempUnit, weightUnit, darkMode })
      );
    } catch {
      // Ignore quota errors
    }
  }, [tempUnit, weightUnit, darkMode]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const vitalsEval = useMemo(
    () =>
      evaluateVitals(
        activePatient.species,
        activePatient.weightKg,
        vitals,
        tempUnit
      ),
    [activePatient.species, activePatient.weightKg, vitals, tempUnit]
  );

  const checkCountsByPatient = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of historyRecords) {
      counts[r.animalId] = (counts[r.animalId] ?? 0) + 1;
    }
    return counts;
  }, [historyRecords]);

  const resetIntakeForPatient = (patient: AnimalProfile) => {
    setVitals(getDefaultVitalsForSpecies(patient.species, patient.weightKg));
    setSelectedSymptoms([]);
    setDuration("Under 12 hours");
    setAppetite("Normal food & water intake");
    setClinicalNotes("");
    setPhotoDataUrl(null);
    setAssessment(null);
    setAssessmentError(null);
    setChatMessages([]);
  };

  const handleSelectPatient = (id: string) => {
    const target = patients.find((p) => p.id === id);
    if (!target) return;
    setActivePatientId(target.id);
    resetIntakeForPatient(target);
  };

  const handleQuickSpeciesChange = (species: SpeciesId) => {
    const matchingExisting = patients.find((p) => p.species === species);
    if (matchingExisting) {
      handleSelectPatient(matchingExisting.id);
      return;
    }
    const spec = SPECIES_SPECS[species];
    const updatedPatient: AnimalProfile = {
      ...activePatient,
      species,
      weightKg: spec.defaultWeightKg,
      breed: `${spec.label} (Unspecified)`,
      avatarUrl: spec.portraitUrl,
    };
    setPatients((prev) =>
      prev.map((p) => (p.id === activePatient.id ? updatedPatient : p))
    );
    resetIntakeForPatient(updatedPatient);
  };

  const handleToggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = CLINICAL_CASE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const patient =
      patients.find((p) => p.id === preset.patientId) ??
      DEFAULT_PATIENTS.find((p) => p.id === preset.patientId);
    if (patient) {
      if (!patients.some((p) => p.id === patient.id)) {
        setPatients((prev) => [patient, ...prev]);
      }
      setActivePatientId(patient.id);
    }
    setVitals(preset.vitals);
    setSelectedSymptoms(preset.symptoms);
    setDuration(preset.duration);
    setAppetite(preset.appetite);
    setClinicalNotes(preset.clinicalNotes);
    setPhotoDataUrl(null);
    setAssessment(null);
    setAssessmentError(null);
    setChatMessages([]);
  };

  const handleRunAssessment = async () => {
    setIsAssessing(true);
    setAssessmentError(null);
    setChatMessages([]);

    let imageBase64: string | undefined;
    if (photoDataUrl && photoDataUrl.includes(",")) {
      imageBase64 = photoDataUrl.split(",")[1];
    }

    const vitalsSummaryText = formatVitalsSummaryForAI(vitalsEval, tempUnit);

    try {
      const result = await assessAnimalHealth({
        animalProfile: activePatient,
        vitals,
        vitalsSummaryText,
        symptoms: selectedSymptoms,
        duration,
        appetite,
        clinicalNotes,
        imageBase64,
        imageMimeType: imageBase64 ? photoMimeType : undefined,
      });

      setAssessment(result);

      const record: HealthCheckRecord = {
        id: `check-${Date.now()}`,
        animalId: activePatient.id,
        animalName: activePatient.name,
        species: activePatient.species,
        breed: activePatient.breed,
        timestamp: Date.now(),
        vitals: { ...vitals },
        vitalsSummary: vitalsEval,
        symptoms: [...selectedSymptoms],
        duration,
        appetite,
        clinicalNotes,
        hasPhoto: Boolean(imageBase64),
        assessment: result,
      };
      setHistoryRecords((prev) => [record, ...prev]);
    } catch (err) {
      setAssessmentError(
        err instanceof Error
          ? err.message
          : "Unable to complete veterinary assessment."
      );
    } finally {
      setIsAssessing(false);
    }
  };

  const handleSendChat = async (question: string) => {
    if (!assessment) return;
    const userMsg: ChatMessage = {
      role: "user",
      content: question,
      timestamp: Date.now(),
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setIsSendingChat(true);

    const contextSummary = `Patient: ${activePatient.name} (${SPECIES_SPECS[activePatient.species].label}, ${activePatient.breed}, ${activePatient.ageYears} yrs, ${activePatient.weightKg} kg)
Vitals: ${formatVitalsSummaryForAI(vitalsEval, tempUnit)}
Symptoms: ${selectedSymptoms.join(", ") || "None"}
Notes: ${clinicalNotes || "None"}
Triage Classification: ${assessment.urgencyLevel}
Urgency Summary: ${assessment.urgencySummary}
Differentials: ${assessment.differentialConsiderations.map((d) => d.condition).join(", ")}`;

    try {
      const reply = await sendTriageFollowUp({
        contextSummary,
        history: nextHistory,
        question,
      });
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: reply,
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Unable to reply right now. Please try again.",
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleInspectRecord = (record: HealthCheckRecord) => {
    const matchedPatient = patients.find((p) => p.id === record.animalId);
    if (matchedPatient) {
      setActivePatientId(matchedPatient.id);
    }
    setVitals(record.vitals);
    setSelectedSymptoms(record.symptoms);
    setDuration(record.duration);
    setAppetite(record.appetite);
    setClinicalNotes(record.clinicalNotes);
    setPhotoDataUrl(null);
    setAssessment(record.assessment);
    setAssessmentError(null);
    setChatMessages([]);
    setDestination("check");
  };

  const handleSaveNewPatient = (profile: AnimalProfile) => {
    setPatients((prev) => [profile, ...prev]);
    setActivePatientId(profile.id);
    resetIntakeForPatient(profile);
    setDestination("check");
  };

  const handleDeletePatient = (id: string) => {
    setPatients((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activePatientId === id && next.length > 0) {
        setActivePatientId(next[0].id);
        resetIntakeForPatient(next[0]);
      }
      return next;
    });
  };

  const navItems: Array<{ id: AppDestination; label: string }> = [
    { id: "check", label: "Health Check" },
    { id: "guide", label: "Vitals Guide" },
    { id: "history", label: "History" },
    { id: "patients", label: "Patients" },
  ];

  const mobilePageTitle =
    destination === "check"
      ? `${activePatient.name} · Health Check`
      : destination === "guide"
      ? "Vitals Guide"
      : destination === "history"
      ? "Check History"
      : "Patients";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0E17] text-slate-900 dark:text-slate-100">
      {/* Desktop Top Bar — Strict 3-Zone Contract */}
      <header className="hidden lg:flex items-center justify-between gap-8 px-8 h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-30 print:hidden">
        <button
          type="button"
          onClick={() => setDestination("check")}
          className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          VetScope
        </button>

        <nav
          className="flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const active = destination === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDestination(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "border-blue-700 text-slate-900 dark:border-blue-400 dark:text-slate-100"
                    : "border-transparent hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => {
              resetIntakeForPatient(activePatient);
              setDestination("check");
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            New Check
          </button>
        </div>
      </header>

      {/* Mobile Compact App Bar (48px) */}
      <header className="lg:hidden sticky top-0 z-30 h-12 px-4 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 print:hidden">
        <span className="text-sm font-display font-bold tracking-tight text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
          VetScope
        </span>
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
          {mobilePageTitle}
        </span>
        <button
          type="button"
          onClick={() => setDarkMode((d) => !d)}
          aria-label="Toggle color theme"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-10">
        {/* Workspace Calibration Toolbar (below top bar) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200/80 dark:border-slate-800 print:hidden">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Clinical Assessment Console</span>
            <span aria-hidden="true">·</span>
            <span>{SPECIES_SPECS[activePatient.species].label} Protocol</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {historyRecords.length} logged{" "}
              {historyRecords.length === 1 ? "check" : "checks"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(["kg", "lbs"] as WeightUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setWeightUnit(u)}
                  className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    weightUnit === u
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>

            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(["C", "F"] as TempUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setTempUnit(u)}
                  className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    tempUnit === u
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  °{u}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle dark mode"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Route Views */}
        {destination === "check" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 xl:col-span-4">
              <IntakeConsole
                patients={patients}
                activePatient={activePatient}
                onSelectPatient={handleSelectPatient}
                onQuickSpeciesChange={handleQuickSpeciesChange}
                onOpenNewPatientModal={() => setIsNewPatientModalOpen(true)}
                vitals={vitals}
                onVitalsChange={setVitals}
                tempUnit={tempUnit}
                onTempUnitChange={setTempUnit}
                weightUnit={weightUnit}
                selectedSymptoms={selectedSymptoms}
                onToggleSymptom={handleToggleSymptom}
                duration={duration}
                onDurationChange={setDuration}
                appetite={appetite}
                onAppetiteChange={setAppetite}
                clinicalNotes={clinicalNotes}
                onClinicalNotesChange={setClinicalNotes}
                photoDataUrl={photoDataUrl}
                onPhotoChange={(url, mime) => {
                  setPhotoDataUrl(url);
                  if (mime) setPhotoMimeType(mime);
                }}
                onLoadPreset={handleLoadPreset}
                onResetCheck={() => resetIntakeForPatient(activePatient)}
                onRunAssessment={handleRunAssessment}
                isAssessing={isAssessing}
              />
            </div>

            <div className="lg:col-span-8 xl:col-span-8">
              <AssessmentReportView
                patient={activePatient}
                vitalsEval={vitalsEval}
                bodyConditionScore={vitals.bodyConditionScore}
                selectedSymptoms={selectedSymptoms}
                assessment={assessment}
                isAssessing={isAssessing}
                error={assessmentError}
                chatMessages={chatMessages}
                isSendingChat={isSendingChat}
                onSendChat={handleSendChat}
                onRunAssessment={handleRunAssessment}
                onLoadPreset={handleLoadPreset}
              />
            </div>
          </div>
        )}

        {destination === "guide" && (
          <VitalsGuideView
            initialSpecies={activePatient.species}
            tempUnit={tempUnit}
            onStartCheckForSpecies={(sp) => {
              handleQuickSpeciesChange(sp);
              setDestination("check");
            }}
          />
        )}

        {destination === "history" && (
          <HistoryView
            records={historyRecords}
            tempUnit={tempUnit}
            onInspectRecord={handleInspectRecord}
            onDeleteRecord={(id) =>
              setHistoryRecords((prev) => prev.filter((r) => r.id !== id))
            }
            onStartNewCheck={() => setDestination("check")}
          />
        )}

        {destination === "patients" && (
          <PatientsView
            patients={patients}
            activePatientId={activePatient.id}
            weightUnit={weightUnit}
            checkCountsByPatient={checkCountsByPatient}
            onSelectForCheck={(id) => {
              handleSelectPatient(id);
              setDestination("check");
            }}
            onAddPatient={() => setIsNewPatientModalOpen(true)}
            onDeletePatient={handleDeletePatient}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Navigation (<= 60px) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-15 pb-safe bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center print:hidden"
        aria-label="Mobile navigation"
      >
        {(
          [
            { id: "check", label: "Check", icon: Activity },
            { id: "guide", label: "Guide", icon: BookOpen },
            { id: "history", label: "History", icon: ClipboardList },
            { id: "patients", label: "Patients", icon: PawPrint },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = destination === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDestination(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors cursor-pointer ${
                active
                  ? "text-blue-700 dark:text-blue-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={active ? 2.25 : 1.75} />
              <span className="text-[11px] font-medium mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Add Animal Profile Modal */}
      <PatientModal
        isOpen={isNewPatientModalOpen}
        weightUnit={weightUnit}
        onClose={() => setIsNewPatientModalOpen(false)}
        onSave={handleSaveNewPatient}
      />
    </div>
  );
}
