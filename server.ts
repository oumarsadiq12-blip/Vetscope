import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("ETIMEDOUT") ||
        msg.includes("ECONNRESET");
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

function handleApiError(res: Response, err: unknown) {
  const message = err instanceof Error ? err.message : "Unexpected server error";
  console.error("Gemini API error:", message);

  if (message === "GEMINI_API_KEY_MISSING") {
    return res.status(500).json({
      error: "Gemini API key is not configured. Check Settings > Secrets.",
      code: "API_KEY_MISSING",
    });
  }
  if (message.includes("403") || message.includes("PERMISSION_DENIED")) {
    return res.status(403).json({
      error: "API key permission denied. Please verify your Gemini API key in Settings > Secrets.",
      code: "PERMISSION_DENIED",
    });
  }
  if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
    return res.status(429).json({
      error: "Rate limit reached. Please wait a moment and try again.",
      code: "RESOURCE_EXHAUSTED",
    });
  }
  return res.status(500).json({
    error: "Unable to complete veterinary triage assessment right now. Please try again.",
    code: "ASSESSMENT_FAILED",
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/assess-health", async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        animalProfile?: {
          name?: string;
          species?: string;
          breed?: string;
          ageYears?: number;
          weightKg?: number;
          sex?: string;
        };
        vitals?: {
          temperatureC?: number | null;
          heartRateBpm?: number | null;
          respiratoryRateBpm?: number | null;
          crtSeconds?: number | null;
          mucousMembranes?: string;
          hydration?: string;
          bodyConditionScore?: number;
        };
        vitalsSummaryText?: string;
        symptoms?: string[];
        duration?: string;
        appetite?: string;
        clinicalNotes?: string;
        imageBase64?: string;
        imageMimeType?: string;
      };

      const species = body.animalProfile?.species?.trim() || "";
      const symptoms = Array.isArray(body.symptoms) ? body.symptoms : [];
      const clinicalNotes =
        typeof body.clinicalNotes === "string" ? body.clinicalNotes.trim() : "";
      const hasImage =
        typeof body.imageBase64 === "string" && body.imageBase64.length > 20;

      if (!species) {
        return res.status(400).json({ error: "Please select an animal species." });
      }

      if (
        symptoms.length === 0 &&
        clinicalNotes.length < 4 &&
        !hasImage &&
        !body.vitalsSummaryText
      ) {
        return res.status(400).json({
          error:
            "Please record vital signs, select symptoms, describe observations, or upload a photo.",
        });
      }

      const ai = getGeminiClient();

      const promptText = `Conduct a structured veterinary health triage assessment for the following animal patient.

PATIENT PROFILE:
- Name: ${body.animalProfile?.name || "Unnamed Patient"}
- Species: ${species}
- Breed: ${body.animalProfile?.breed || "Mixed / Unspecified"}
- Age: ${typeof body.animalProfile?.ageYears === "number" ? `${body.animalProfile.ageYears} years` : "Unspecified"}
- Weight: ${typeof body.animalProfile?.weightKg === "number" ? `${body.animalProfile.weightKg} kg` : "Unspecified"}
- Sex / Status: ${body.animalProfile?.sex || "Unknown"}

RECORDED VITAL SIGNS & CALIBRATION:
${body.vitalsSummaryText || "No vitals entered"}
- Mucous Membranes: ${body.vitals?.mucousMembranes || "not_checked"}
- Capillary Refill Time (CRT): ${body.vitals?.crtSeconds !== null && body.vitals?.crtSeconds !== undefined ? `${body.vitals.crtSeconds} s` : "Not checked"}
- Skin Turgor / Hydration: ${body.vitals?.hydration || "not_checked"}
- Body Condition Score (1-9 scale): ${body.vitals?.bodyConditionScore ?? 5}/9

OBSERVED SYMPTOMS & HISTORY:
- Selected Symptoms: ${symptoms.length > 0 ? symptoms.join(", ") : "None selected (routine/preventive or vital check)"}
- Symptom Duration: ${body.duration || "Not specified"}
- Appetite & Water Intake: ${body.appetite || "Not specified"}
- Owner / Caretaker Clinical Notes: ${clinicalNotes || "None provided"}
- Visual Inspection Image Attached: ${hasImage ? "Yes — carefully examine the attached image for lesions, swelling, discharge, inflammation, coat quality, or posture." : "No image attached"}`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (hasImage && body.imageBase64) {
        parts.push({
          inlineData: {
            mimeType: body.imageMimeType || "image/jpeg",
            data: body.imageBase64,
          },
        });
      }
      parts.push({ text: promptText });

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: { parts },
          config: {
            systemInstruction:
              "You are a senior veterinary triage clinician assisting an animal owner or livestock caretaker. Analyze species-specific vital signs, reported symptoms, history, and any attached photograph with clinical precision and calm clarity. Always calibrate physiological interpretation to the exact species (e.g., canine, feline, equine, lagomorph/rabbit, avian, bovine). Classify urgency conservatively: if there are critical vital abnormalities (e.g., cyanotic/brick-red/pale gums, CRT > 2s, severe hypothermia/hyperthermia, respiratory distress, rabbit GI stasis/anorexia >12h, equine colic signs, avian open-mouth breathing), escalate appropriately to Urgent Same-Day Care or Emergency. Never prescribe prescription medications or dosages. Provide practical, species-safe immediate care steps and explicit contraindications (e.g., never give acetaminophen/ibuprofen to cats/dogs). If no image is provided, state 'No visual media provided for this assessment.' in visualObservations.",
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                urgencyLevel: {
                  type: Type.STRING,
                  description:
                    "Must be exactly one of: 'Routine Monitoring', 'Schedule Vet Visit (24-48h)', 'Urgent Same-Day Care', 'Emergency - Immediate Vet Attention'",
                },
                urgencySummary: {
                  type: Type.STRING,
                  description:
                    "1-2 crisp sentences explaining the clinical urgency classification based on the vitals and signs.",
                },
                vitalsInterpretation: {
                  type: Type.STRING,
                  description:
                    "Objective veterinary interpretation of the vital signs relative to species and weight norms.",
                },
                visualObservations: {
                  type: Type.STRING,
                  description:
                    "Objective description of visible clinical signs from the uploaded photo, or 'No visual media provided for this assessment.' if none.",
                },
                differentialConsiderations: {
                  type: Type.ARRAY,
                  description: "3 to 4 plausible clinical possibilities ranked by relevance.",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      condition: { type: Type.STRING },
                      likelihood: {
                        type: Type.STRING,
                        description:
                          "One of: 'Primary Consideration', 'Secondary Possibility', 'Rule Out'",
                      },
                      rationale: { type: Type.STRING },
                      supportingSigns: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ["condition", "likelihood", "rationale", "supportingSigns"],
                  },
                },
                safeImmediateCare: {
                  type: Type.ARRAY,
                  description: "3 to 5 safe, species-appropriate monitoring or stabilization steps.",
                  items: { type: Type.STRING },
                },
                contraindications: {
                  type: Type.ARRAY,
                  description: "2 to 4 explicit 'Do Not' safety warnings for this species and presentation.",
                  items: { type: Type.STRING },
                },
                redFlags: {
                  type: Type.ARRAY,
                  description: "3 to 5 acute deterioration signs requiring immediate emergency vet visit.",
                  items: { type: Type.STRING },
                },
                vetQuestions: {
                  type: Type.ARRAY,
                  description: "3 to 4 focused clinical questions to ask the attending veterinarian.",
                  items: { type: Type.STRING },
                },
                disclaimer: {
                  type: Type.STRING,
                  description:
                    "Concise clinical disclaimer clarifying this triage aid does not replace a licensed veterinarian's examination.",
                },
              },
              required: [
                "urgencyLevel",
                "urgencySummary",
                "vitalsInterpretation",
                "visualObservations",
                "differentialConsiderations",
                "safeImmediateCare",
                "contraindications",
                "redFlags",
                "vetQuestions",
                "disclaimer",
              ],
            },
          },
        })
      );

      const jsonText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(jsonText);
      return res.json(parsed);
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  app.post("/api/triage-chat", async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        contextSummary?: string;
        history?: Array<{ role: "user" | "assistant"; content: string }>;
        question?: string;
      };

      const question =
        typeof body.question === "string" ? body.question.trim() : "";
      if (!question || question.length > 2000) {
        return res.status(400).json({ error: "Please enter a valid follow-up question." });
      }

      const ai = getGeminiClient();
      const historyLines = (body.history ?? [])
        .slice(-8)
        .map((m) => `${m.role === "user" ? "Caretaker" : "VetScope Clinician"}: ${m.content}`)
        .join("\n");

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `CASE CONTEXT:
${body.contextSummary || "General animal health question"}

RECENT CONVERSATION:
${historyLines || "None"}

NEW QUESTION FROM CARETAKER:
${question}`,
          config: {
            systemInstruction:
              "You are a veterinary triage clinician answering a follow-up question grounded in the animal's recorded vitals, species, and triage assessment. Be concise, practical, empathetic, and medically responsible. Never prescribe prescription drug dosages. Highlight red flags clearly if relevant.",
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      return res.json({ reply: (response.text ?? "").trim() });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
