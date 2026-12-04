import type { AnimalProfile, SpeciesId, VitalsInput } from "../types";

export interface VitalRangeSpec {
  minNormal: number;
  maxNormal: number;
  minCritical: number;
  maxCritical: number;
  absMin: number;
  absMax: number;
  step: number;
}

export interface AnatomicalCheckPoint {
  id: string;
  label: string;
  location: string;
  technique: string;
  x: number; // 0..100 SVG coordinate
  y: number; // 0..100 SVG coordinate
}

export interface SpeciesReferenceSpec {
  id: SpeciesId;
  label: string;
  scientificGroup: string;
  portraitUrl?: string;
  defaultWeightKg: number;
  temperatureC: VitalRangeSpec;
  heartRateBpm: (weightKg: number) => VitalRangeSpec;
  respiratoryRateBpm: VitalRangeSpec;
  crtMaxNormalSec: number;
  speciesSpecificAlerts: string[];
  examChecklist: string[];
  anatomicalPoints: AnatomicalCheckPoint[];
}

export const SPECIES_SPECS: Record<SpeciesId, SpeciesReferenceSpec> = {
  dog: {
    id: "dog",
    label: "Dog",
    scientificGroup: "Canine",
    portraitUrl: "/src/assets/images/patient_canine_portrait_1796383025902.jpg",
    defaultWeightKg: 22,
    temperatureC: {
      minNormal: 38.0,
      maxNormal: 39.2,
      minCritical: 37.0,
      maxCritical: 40.3,
      absMin: 35.0,
      absMax: 42.5,
      step: 0.1,
    },
    heartRateBpm: (weightKg: number) => {
      if (weightKg > 0 && weightKg < 10) {
        return {
          minNormal: 90,
          maxNormal: 160,
          minCritical: 60,
          maxCritical: 200,
          absMin: 30,
          absMax: 260,
          step: 2,
        };
      }
      if (weightKg >= 25) {
        return {
          minNormal: 60,
          maxNormal: 100,
          minCritical: 45,
          maxCritical: 150,
          absMin: 30,
          absMax: 240,
          step: 2,
        };
      }
      return {
        minNormal: 70,
        maxNormal: 120,
        minCritical: 50,
        maxCritical: 170,
        absMin: 30,
        absMax: 250,
        step: 2,
      };
    },
    respiratoryRateBpm: {
      minNormal: 10,
      maxNormal: 30,
      minCritical: 6,
      maxCritical: 48,
      absMin: 4,
      absMax: 90,
      step: 1,
    },
    crtMaxNormalSec: 2.0,
    speciesSpecificAlerts: [
      "Unproductive retching with abdominal distension (possible GDV/bloat)",
      "Pale, white, or brick-red gums with CRT > 2.0 seconds",
      "Resting respiratory rate persistently > 35 breaths/min when not panting",
    ],
    examChecklist: [
      "Count chest rise and fall while completely at rest (panting invalidates resting RR).",
      "Check femoral pulse on inner upper thigh or palpate left 5th intercostal space.",
      "Press upper gum above canine tooth gently for 1 second and time pink color return.",
      "Check skin elasticity between shoulder blades; hydrated skin snaps back in < 1s.",
    ],
    anatomicalPoints: [
      {
        id: "oral",
        label: "Gums & CRT",
        location: "Upper gingival mucosa above canine tooth",
        technique: "Lift upper lip. Confirm moist pink color; press blanch spot and count seconds to refill (< 2s normal).",
        x: 22,
        y: 34,
      },
      {
        id: "scruff",
        label: "Hydration Tent",
        location: "Dorsal neck / between shoulder blades",
        technique: "Gently tent loose skin upward and release. Immediate snap-back (< 1s) indicates normal hydration.",
        x: 42,
        y: 28,
      },
      {
        id: "heart",
        label: "Cardiac Auscultation",
        location: "Left chest wall behind elbow (4th-6th rib)",
        technique: "Place fingers or stethoscope behind left elbow; count beats for 15 seconds and multiply by 4.",
        x: 40,
        y: 52,
      },
      {
        id: "femoral",
        label: "Femoral Pulse",
        location: "Inner medial thigh crease",
        technique: "Palpate the femoral artery lightly with two fingertips to assess pulse strength and rhythm.",
        x: 68,
        y: 56,
      },
      {
        id: "temp",
        label: "Core Temperature",
        location: "Rectal measurement (lubricated digital probe)",
        technique: "Insert lubricated digital veterinary thermometer 2-3 cm gently along dorsal rectal wall.",
        x: 82,
        y: 36,
      },
    ],
  },
  cat: {
    id: "cat",
    label: "Cat",
    scientificGroup: "Feline",
    portraitUrl: "/src/assets/images/patient_feline_portrait_1796383025885.jpg",
    defaultWeightKg: 4.5,
    temperatureC: {
      minNormal: 38.1,
      maxNormal: 39.2,
      minCritical: 37.0,
      maxCritical: 40.2,
      absMin: 35.0,
      absMax: 42.0,
      step: 0.1,
    },
    heartRateBpm: () => ({
      minNormal: 140,
      maxNormal: 220,
      minCritical: 100,
      maxCritical: 250,
      absMin: 60,
      absMax: 280,
      step: 2,
    }),
    respiratoryRateBpm: {
      minNormal: 16,
      maxNormal: 36,
      minCritical: 10,
      maxCritical: 50,
      absMin: 6,
      absMax: 90,
      step: 1,
    },
    crtMaxNormalSec: 2.0,
    speciesSpecificAlerts: [
      "Open-mouth breathing or panting at rest is always urgent in cats",
      "Straining in litter box with no urine output (possible urethral obstruction)",
      "Complete anorexia > 24-36 hours risks feline hepatic lipidosis",
    ],
    examChecklist: [
      "Measure sleeping respiratory rate first before handling to avoid stress elevation.",
      "Observe abdominal effort — cats should breathe smoothly without belly heave.",
      "Inspect gum color gently; pale or bluish gums require urgent care.",
      "Verify litter box output (urine clumps and stool) over the last 24 hours.",
    ],
    anatomicalPoints: [
      {
        id: "oral",
        label: "Gums & CRT",
        location: "Upper labial gingiva",
        technique: "Gently lift upper lip; normal feline gums are pale-pink to pink and moist with CRT < 2s.",
        x: 24,
        y: 34,
      },
      {
        id: "scruff",
        label: "Skin Turgor",
        location: "Dorsal shoulder blades",
        technique: "Gently lift skin over shoulders; delayed settling (> 1-2s) suggests clinical dehydration.",
        x: 42,
        y: 28,
      },
      {
        id: "heart",
        label: "Apex Beat",
        location: "Lower left chest behind elbow",
        technique: "Feline hearts beat rapidly (140-220 bpm); count for 15s and multiply by 4 while purring stops.",
        x: 41,
        y: 53,
      },
      {
        id: "resp",
        label: "Resting Breathing",
        location: "Flank & thoracic wall",
        technique: "Watch chest rise while resting or sleeping; healthy sleeping rate is typically < 30 breaths/min.",
        x: 56,
        y: 44,
      },
      {
        id: "temp",
        label: "Core Temperature",
        location: "Rectal or calibrated ear canal",
        technique: "Use calm gentle restraint with a lubricated digital thermometer if tolerated without distress.",
        x: 80,
        y: 36,
      },
    ],
  },
  horse: {
    id: "horse",
    label: "Horse",
    scientificGroup: "Equine",
    portraitUrl: "/src/assets/images/patient_equine_portrait_1796383026544.jpg",
    defaultWeightKg: 500,
    temperatureC: {
      minNormal: 37.2,
      maxNormal: 38.3,
      minCritical: 36.2,
      maxCritical: 39.4,
      absMin: 35.0,
      absMax: 41.5,
      step: 0.1,
    },
    heartRateBpm: () => ({
      minNormal: 28,
      maxNormal: 44,
      minCritical: 20,
      maxCritical: 60,
      absMin: 16,
      absMax: 120,
      step: 1,
    }),
    respiratoryRateBpm: {
      minNormal: 8,
      maxNormal: 16,
      minCritical: 5,
      maxCritical: 30,
      absMin: 4,
      absMax: 60,
      step: 1,
    },
    crtMaxNormalSec: 2.0,
    speciesSpecificAlerts: [
      "Resting heart rate > 60 bpm paired with pawing, flank-watching, or rolling (colic alert)",
      "Dark red or purple-rimmed ('toxic line') gums with CRT > 2.5s",
      "Absent gut sounds in one or more abdominal quadrants",
    ],
    examChecklist: [
      "Palpate digital pulse at the fetlock/pastern for pounding warmth (laminitis check).",
      "Check facial artery along the lower jawline to count resting heart rate.",
      "Listen on all 4 abdominal quadrants (upper/lower left & right) for borborygmi.",
      "Inspect mucous membranes above incisors for pink moisture vs. brick-red congestion.",
    ],
    anatomicalPoints: [
      {
        id: "oral",
        label: "Mucous Membranes",
        location: "Upper gingiva above corner incisors",
        technique: "Part lips cleanly; assess pink moistness and press for < 2s CRT. Check for dark toxic line.",
        x: 16,
        y: 35,
      },
      {
        id: "pulse",
        label: "Facial Artery Pulse",
        location: "Ventral border of mandible (jawline)",
        technique: "Curl fingers beneath lower jawbone to feel the cord-like facial artery; count for 30s x 2.",
        x: 26,
        y: 41,
      },
      {
        id: "gut",
        label: "Gut Motility",
        location: "Left & right paralumbar fossa / flank",
        technique: "Press ear or stethoscope to flank; normal horses produce gentle gurgles every 15-30 seconds.",
        x: 61,
        y: 46,
      },
      {
        id: "hoof",
        label: "Digital Pulse",
        location: "Back of fetlock / pastern groove",
        technique: "Normal digital pulse is barely palpable; a strong bounding pulse indicates hoof inflammation.",
        x: 39,
        y: 84,
      },
      {
        id: "temp",
        label: "Core Temperature",
        location: "Rectal measurement (stand safely at hip)",
        technique: "Stand close beside left hip, lift tail gently, and insert tethered thermometer.",
        x: 84,
        y: 34,
      },
    ],
  },
  rabbit: {
    id: "rabbit",
    label: "Rabbit",
    scientificGroup: "Lagomorph",
    portraitUrl: "/src/assets/images/patient_rabbit_portrait_1796383026551.jpg",
    defaultWeightKg: 2.2,
    temperatureC: {
      minNormal: 38.5,
      maxNormal: 40.0,
      minCritical: 37.5,
      maxCritical: 41.0,
      absMin: 35.5,
      absMax: 42.5,
      step: 0.1,
    },
    heartRateBpm: () => ({
      minNormal: 180,
      maxNormal: 250,
      minCritical: 120,
      maxCritical: 300,
      absMin: 80,
      absMax: 340,
      step: 5,
    }),
    respiratoryRateBpm: {
      minNormal: 30,
      maxNormal: 60,
      minCritical: 18,
      maxCritical: 90,
      absMin: 10,
      absMax: 140,
      step: 2,
    },
    crtMaxNormalSec: 2.0,
    speciesSpecificAlerts: [
      "Zero food intake or zero fecal pellets for > 12 hours (GI stasis emergency)",
      "Cold ears paired with rectal temperature < 37.8 °C (hypothermia shock risk)",
      "Loud tooth grinding (bruxism), hunched posture, or head tilt",
    ],
    examChecklist: [
      "Confirm fecal pellet count, size, and moisture produced in the last 12 hours.",
      "Feel ear pinnae temperature and assess hunched posture vs. relaxed stretch.",
      "Palpate abdomen gently — a tight, doughy, or gas-distended belly needs urgent care.",
      "Check chin and forepaws for wet saliva staining (dental malocclusion sign).",
    ],
    anatomicalPoints: [
      {
        id: "ears",
        label: "Ear Perfusion & Temp",
        location: "Marginal ear vein & pinnae",
        technique: "Assess warmth and ear vein fill; icy cold ears in a lethargic rabbit suggest shock or hypothermia.",
        x: 34,
        y: 18,
      },
      {
        id: "dental",
        label: "Incisors & Chin",
        location: "Upper/lower incisors & dewlap",
        technique: "Check for damp fur under chin (drooling from molar spurs) and symmetrical incisor alignment.",
        x: 24,
        y: 42,
      },
      {
        id: "abdomen",
        label: "Cecum / GI Motility",
        location: "Mid-ventral abdomen",
        technique: "Listen gently for soft intestinal gurgles; quiet or taut drum-like abdomen signals GI stasis.",
        x: 56,
        y: 62,
      },
      {
        id: "hocks",
        label: "Pododermatitis Check",
        location: "Plantar hind feet",
        technique: "Inspect fur padding on bottom of hind hocks for redness, calluses, or ulceration.",
        x: 72,
        y: 80,
      },
    ],
  },
  bird: {
    id: "bird",
    label: "Bird",
    scientificGroup: "Avian",
    portraitUrl: "/src/assets/images/patient_avian_portrait_1796383026520.jpg",
    defaultWeightKg: 0.12,
    temperatureC: {
      minNormal: 40.0,
      maxNormal: 42.2,
      minCritical: 38.8,
      maxCritical: 43.2,
      absMin: 37.0,
      absMax: 44.5,
      step: 0.1,
    },
    heartRateBpm: (weightKg: number) => {
      if (weightKg >= 0.35) {
        return {
          minNormal: 120,
          maxNormal: 240,
          minCritical: 90,
          maxCritical: 300,
          absMin: 60,
          absMax: 450,
          step: 5,
        };
      }
      return {
        minNormal: 220,
        maxNormal: 380,
        minCritical: 150,
        maxCritical: 480,
        absMin: 100,
        absMax: 550,
        step: 5,
      };
    },
    respiratoryRateBpm: {
      minNormal: 15,
      maxNormal: 45,
      minCritical: 8,
      maxCritical: 65,
      absMin: 5,
      absMax: 100,
      step: 1,
    },
    crtMaxNormalSec: 2.0,
    speciesSpecificAlerts: [
      "Tail bobbing with each breath, open-beak breathing, or sitting fluffed on cage floor",
      "Any bleeding from broken blood feather or soft-tissue wound (avian blood volume is small)",
      "Sudden drop in fecal output or bright green/yellow urates",
    ],
    examChecklist: [
      "Observe respiratory rate and tail-bobbing BEFORE picking the bird up.",
      "Inspect keel bone prominence gently to evaluate acute weight loss / body condition.",
      "Examine nares (nostrils), cere, eyes, and vent area for discharge or pasting.",
      "Check droppings paper for 3 distinct components: dark feces, white urates, clear urine.",
    ],
    anatomicalPoints: [
      {
        id: "nares",
        label: "Nares & Choana",
        location: "Cere / nostrils & eyes",
        technique: "Confirm symmetrical dry nares without crusting, sneezing, or periorbital swelling.",
        x: 34,
        y: 26,
      },
      {
        id: "keel",
        label: "Keel & Pectoral Mass",
        location: "Midline sternum (breastbone)",
        technique: "Palpate breast muscle on either side of keel; sharp knife-like keel indicates muscle wasting.",
        x: 47,
        y: 48,
      },
      {
        id: "tail",
        label: "Tail-Bobbing Check",
        location: "Tail feathers at rest",
        technique: "Count breaths at rest; rhythmic downward tail bobbing indicates labored air-sac effort.",
        x: 68,
        y: 72,
      },
      {
        id: "vent",
        label: "Vent & Droppings",
        location: "Cloacal vent feathers",
        technique: "Vent feathers should be clean and dry; matted urates suggest GI, renal, or reproductive distress.",
        x: 56,
        y: 66,
      },
    ],
  },
  cattle: {
    id: "cattle",
    label: "Cattle",
    scientificGroup: "Bovine",
    defaultWeightKg: 580,
    temperatureC: {
      minNormal: 38.0,
      maxNormal: 39.3,
      minCritical: 37.0,
      maxCritical: 40.3,
      absMin: 35.5,
      absMax: 42.0,
      step: 0.1,
    },
    heartRateBpm: () => ({
      minNormal: 48,
      maxNormal: 84,
      minCritical: 35,
      maxCritical: 110,
      absMin: 24,
      absMax: 150,
      step: 2,
    }),
    respiratoryRateBpm: {
      minNormal: 15,
      maxNormal: 35,
      minCritical: 8,
      maxCritical: 55,
      absMin: 5,
      absMax: 90,
      step: 1,
    },
    crtMaxNormalSec: 2.0,
    speciesSpecificAlerts: [
      "Left paralumbar fossa distension ('tight drum' bloat) with respiratory distress",
      "Downer cow unable to rise with cold ears (hypocalcemia / milk fever risk)",
      "Rectal fever > 39.7 °C with nasal discharge or separation from herd",
    ],
    examChecklist: [
      "Check left flank (rumen) for primary contractions: 1–2 firm contractions per minute is normal.",
      "Inspect eye recess (sunken eyes indicate moderate-to-severe dehydration).",
      "Check muzzle moisture — healthy cattle typically maintain a cool, moist muzzle.",
      "Observe cud chewing (rumination) and separation from the herd.",
    ],
    anatomicalPoints: [
      {
        id: "muzzle",
        label: "Muzzle & Mucosa",
        location: "Nasal planum & lower labial gums",
        technique: "Healthy cattle show moist muzzle droplets and pink gums with CRT < 2s.",
        x: 18,
        y: 42,
      },
      {
        id: "eye",
        label: "Eye Sunkenness",
        location: "Orbital rim",
        technique: "Evaluate gap between eyeball and lower eyelid; sunken globe gauges dehydration percentage.",
        x: 24,
        y: 32,
      },
      {
        id: "rumen",
        label: "Rumen Contractions",
        location: "Left paralumbar fossa (triangle behind last rib)",
        technique: "Press closed fist firmly into left flank triangle for 2 minutes; expect 2–3 strong rumen waves.",
        x: 56,
        y: 38,
      },
      {
        id: "heart",
        label: "Heart & Jugular",
        location: "Left elbow / lower neck groove",
        technique: "Auscultate behind left elbow and inspect jugular vein for abnormal distension or pulse.",
        x: 36,
        y: 56,
      },
      {
        id: "temp",
        label: "Core Temperature",
        location: "Rectal measurement",
        technique: "Restrain safely in chute/headgate; insert lubricated probe gently and hold against rectal mucosa.",
        x: 84,
        y: 36,
      },
    ],
  },
};

export interface SymptomCategory {
  id: string;
  label: string;
  items: string[];
}

export const SYMPTOM_CATEGORIES: SymptomCategory[] = [
  {
    id: "gi",
    label: "Digestive & Appetite",
    items: [
      "Loss of appetite",
      "Vomiting / regurgitation",
      "Diarrhea / loose stool",
      "Constipation / no stool",
      "Abdominal swelling / bloat",
      "Excessive drooling",
    ],
  },
  {
    id: "resp",
    label: "Breathing & Circulation",
    items: [
      "Labored or rapid breathing",
      "Coughing / wheezing",
      "Nasal discharge",
      "Open-mouth breathing",
      "Collapse / fainting",
    ],
  },
  {
    id: "skin",
    label: "Skin, Eyes & Ears",
    items: [
      "Skin rash / redness / hot spot",
      "Wound / laceration / swelling",
      "Eye redness or discharge",
      "Head shaking / ear odor",
      "Hair / feather loss",
    ],
  },
  {
    id: "neuro",
    label: "Mobility & Behavior",
    items: [
      "Lethargy / hiding",
      "Limping / pain on palpation",
      "Tremors or seizures",
      "Head tilt / loss of balance",
      "Restlessness / vocalizing pain",
    ],
  },
  {
    id: "urinary",
    label: "Urinary & Hydration",
    items: [
      "Straining to urinate",
      "Increased thirst / urination",
      "Blood in urine",
      "Sunken eyes / dry gums",
    ],
  },
];

export const DEFAULT_PATIENTS: AnimalProfile[] = [
  {
    id: "patient-milo",
    name: "Milo",
    species: "dog",
    breed: "Golden Retriever",
    ageYears: 5,
    weightKg: 29,
    sex: "Male (Neutered)",
    notes: "Annual wellness baseline; mild seasonal ear sensitivity.",
    avatarUrl: "/src/assets/images/patient_canine_portrait_1796383025902.jpg",
  },
  {
    id: "patient-cleo",
    name: "Cleo",
    species: "cat",
    breed: "Domestic Shorthair Tabby",
    ageYears: 3,
    weightKg: 4.4,
    sex: "Female (Spayed)",
    notes: "Indoor cat; drinks from water fountain.",
    avatarUrl: "/src/assets/images/patient_feline_portrait_1796383025885.jpg",
  },
  {
    id: "patient-atlas",
    name: "Atlas",
    species: "horse",
    breed: "Thoroughbred",
    ageYears: 8,
    weightKg: 510,
    sex: "Male (Neutered)",
    notes: "Turned out on pasture; up to date on tetanus & deworming.",
    avatarUrl: "/src/assets/images/patient_equine_portrait_1796383026544.jpg",
  },
  {
    id: "patient-pip",
    name: "Pip",
    species: "rabbit",
    breed: "Mixed Lop",
    ageYears: 2,
    weightKg: 2.1,
    sex: "Female (Spayed)",
    notes: "Timothy hay diet + daily greens.",
    avatarUrl: "/src/assets/images/patient_rabbit_portrait_1796383026551.jpg",
  },
  {
    id: "patient-kiki",
    name: "Kiki",
    species: "bird",
    breed: "Budgerigar",
    ageYears: 2,
    weightKg: 0.04,
    sex: "Female (Intact)",
    notes: "Pellet and leafy greens diet.",
    avatarUrl: "/src/assets/images/patient_avian_portrait_1796383026520.jpg",
  },
];

export interface ClinicalCasePreset {
  id: string;
  label: string;
  subtitle: string;
  patientId: string;
  vitals: VitalsInput;
  symptoms: string[];
  duration: string;
  appetite: string;
  clinicalNotes: string;
}

export const CLINICAL_CASE_PRESETS: ClinicalCasePreset[] = [
  {
    id: "preset-canine-fever",
    label: "Dog: Lethargy & Elevated Temp",
    subtitle: "39.8 °C fever · reduced appetite · 18 hrs",
    patientId: "patient-milo",
    vitals: {
      temperatureC: 39.8,
      heartRateBpm: 118,
      respiratoryRateBpm: 28,
      crtSeconds: 1.8,
      mucousMembranes: "pink_moist",
      hydration: "mild_1_2s",
      bodyConditionScore: 5,
    },
    symptoms: ["Loss of appetite", "Lethargy / hiding", "Limping / pain on palpation"],
    duration: "12-24 hours",
    appetite: "Refusing kibble, sipping small amounts of water",
    clinicalNotes:
      "Noticeably quiet since last evening after a wooded trail walk. Reluctant to jump onto sofa; mild soreness near left hip.",
  },
  {
    id: "preset-feline-urinary",
    label: "Cat: Litter Box Straining",
    subtitle: "Urgent urinary presentation · 39.0 °C",
    patientId: "patient-cleo",
    vitals: {
      temperatureC: 39.0,
      heartRateBpm: 210,
      respiratoryRateBpm: 38,
      crtSeconds: 2.0,
      mucousMembranes: "pink_moist",
      hydration: "normal_lt1s",
      bodyConditionScore: 5,
    },
    symptoms: ["Straining to urinate", "Restlessness / vocalizing pain", "Lethargy / hiding"],
    duration: "Under 12 hours",
    appetite: "Skipped morning meal",
    clinicalNotes:
      "Visited litter box 5 times in the last 3 hours producing only tiny drops with vocalization.",
  },
  {
    id: "preset-rabbit-stasis",
    label: "Rabbit: Reduced Pellets & Quiet Gut",
    subtitle: "37.7 °C low temp · 14 hrs anorexia",
    patientId: "patient-pip",
    vitals: {
      temperatureC: 37.7,
      heartRateBpm: 165,
      respiratoryRateBpm: 44,
      crtSeconds: 2.2,
      mucousMembranes: "pale",
      hydration: "mild_1_2s",
      bodyConditionScore: 5,
    },
    symptoms: ["Loss of appetite", "Constipation / no stool", "Lethargy / hiding"],
    duration: "12-24 hours",
    appetite: "Refused morning greens and hay",
    clinicalNotes:
      "Hunched in corner of enclosure, ears feel cool to touch, no fresh fecal pellets overnight.",
  },
  {
    id: "preset-equine-wellness",
    label: "Horse: Routine Wellness Check",
    subtitle: "Nominal baseline vitals · alert",
    patientId: "patient-atlas",
    vitals: {
      temperatureC: 37.8,
      heartRateBpm: 36,
      respiratoryRateBpm: 12,
      crtSeconds: 1.5,
      mucousMembranes: "pink_moist",
      hydration: "normal_lt1s",
      bodyConditionScore: 5,
    },
    symptoms: [],
    duration: "Routine Check",
    appetite: "Normal hay & water intake",
    clinicalNotes:
      "Pre-ride baseline check. Bright, alert, responsive; normal gut sounds in all four quadrants.",
  },
];

export function getDefaultVitalsForSpecies(species: SpeciesId, weightKg?: number): VitalsInput {
  const spec = SPECIES_SPECS[species];
  const hr = spec.heartRateBpm(weightKg ?? spec.defaultWeightKg);
  const midTemp = Number(
    ((spec.temperatureC.minNormal + spec.temperatureC.maxNormal) / 2).toFixed(1)
  );
  const midHr = Math.round((hr.minNormal + hr.maxNormal) / 2);
  const midRr = Math.round(
    (spec.respiratoryRateBpm.minNormal + spec.respiratoryRateBpm.maxNormal) / 2
  );
  return {
    temperatureC: midTemp,
    heartRateBpm: midHr,
    respiratoryRateBpm: midRr,
    crtSeconds: 1.5,
    mucousMembranes: "pink_moist",
    hydration: "normal_lt1s",
    bodyConditionScore: 5,
  };
}
