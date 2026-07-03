import type { InteractionSeverity } from "./provider";

// Curated from open/authoritative references — the WHO Model List of Essential
// Medicines and Sri Lanka (NMRA-registered) common practice — NOT extracted from
// the copyrighted BNF (ADR-11). This is a starter set to prove the pipeline and
// safety engine; expand or swap for a licensed source later. Clinical content is
// intentionally general; it is not a substitute for a full formulary.

export const SEED_SOURCE = "WHO EML / NMRA (curated starter set)";
export const SEED_VERSION = "2026.1";

export interface SeedDrug {
  /** Unique display name (used as the upsert key when seeding). */
  name: string;
  genericName: string;
  /** Active ingredient(s), lower-case — the key to cross-brand interaction checks. */
  ingredients: string[];
  atcCode?: string;
  drugClass?: string;
  forms: string[];
  strengths: string[];
  indications?: string;
  cautions?: string;
  contraindications?: string;
}

export interface SeedInteraction {
  /** Two ingredients (lower-case); order does not matter, seeding normalises it. */
  a: string;
  b: string;
  severity: InteractionSeverity;
  mechanism?: string;
  advice?: string;
}

export const SEED_DRUGS: SeedDrug[] = [
  // --- Cardiovascular ---
  {
    name: "Amlodipine",
    genericName: "amlodipine",
    ingredients: ["amlodipine"],
    atcCode: "C08CA01",
    drugClass: "Calcium-channel blocker",
    forms: ["tablet"],
    strengths: ["5 mg", "10 mg"],
    indications: "Hypertension, chronic stable angina.",
    cautions: "Hepatic impairment; may cause peripheral oedema.",
  },
  {
    name: "Atenolol",
    genericName: "atenolol",
    ingredients: ["atenolol"],
    atcCode: "C07AB03",
    drugClass: "Beta-blocker",
    forms: ["tablet"],
    strengths: ["25 mg", "50 mg", "100 mg"],
    indications: "Hypertension, angina, arrhythmias.",
    contraindications: "Asthma, severe bradycardia, uncontrolled heart failure.",
  },
  {
    name: "Enalapril",
    genericName: "enalapril",
    ingredients: ["enalapril"],
    atcCode: "C09AA02",
    drugClass: "ACE inhibitor",
    forms: ["tablet"],
    strengths: ["5 mg", "10 mg", "20 mg"],
    indications: "Hypertension, heart failure.",
    cautions: "Monitor renal function and potassium.",
    contraindications: "Pregnancy, bilateral renal artery stenosis, angioedema history.",
  },
  {
    name: "Ramipril",
    genericName: "ramipril",
    ingredients: ["ramipril"],
    atcCode: "C09AA05",
    drugClass: "ACE inhibitor",
    forms: ["capsule", "tablet"],
    strengths: ["2.5 mg", "5 mg", "10 mg"],
    indications: "Hypertension, heart failure, cardiovascular risk reduction.",
    contraindications: "Pregnancy, angioedema history.",
  },
  {
    name: "Losartan",
    genericName: "losartan",
    ingredients: ["losartan"],
    atcCode: "C09CA01",
    drugClass: "Angiotensin-II receptor antagonist",
    forms: ["tablet"],
    strengths: ["25 mg", "50 mg", "100 mg"],
    indications: "Hypertension, diabetic nephropathy.",
    contraindications: "Pregnancy.",
  },
  {
    name: "Hydrochlorothiazide",
    genericName: "hydrochlorothiazide",
    ingredients: ["hydrochlorothiazide"],
    atcCode: "C03AA03",
    drugClass: "Thiazide diuretic",
    forms: ["tablet"],
    strengths: ["12.5 mg", "25 mg"],
    indications: "Hypertension, oedema.",
    cautions: "May cause hypokalaemia and hyponatraemia.",
  },
  {
    name: "Furosemide",
    genericName: "furosemide",
    ingredients: ["furosemide"],
    atcCode: "C03CA01",
    drugClass: "Loop diuretic",
    forms: ["tablet", "injection"],
    strengths: ["20 mg", "40 mg"],
    indications: "Oedema, heart failure.",
    cautions: "Monitor electrolytes; risk of hypokalaemia.",
  },
  {
    name: "Spironolactone",
    genericName: "spironolactone",
    ingredients: ["spironolactone"],
    atcCode: "C03DA01",
    drugClass: "Potassium-sparing diuretic",
    forms: ["tablet"],
    strengths: ["25 mg", "50 mg"],
    indications: "Heart failure, resistant hypertension, ascites.",
    cautions: "Risk of hyperkalaemia; monitor potassium and renal function.",
  },
  {
    name: "Digoxin",
    genericName: "digoxin",
    ingredients: ["digoxin"],
    atcCode: "C01AA05",
    drugClass: "Cardiac glycoside",
    forms: ["tablet"],
    strengths: ["62.5 mcg", "125 mcg", "250 mcg"],
    indications: "Atrial fibrillation, heart failure.",
    cautions: "Narrow therapeutic index; toxicity worsened by hypokalaemia.",
  },
  {
    name: "Atorvastatin",
    genericName: "atorvastatin",
    ingredients: ["atorvastatin"],
    atcCode: "C10AA05",
    drugClass: "Statin (HMG-CoA reductase inhibitor)",
    forms: ["tablet"],
    strengths: ["10 mg", "20 mg", "40 mg"],
    indications: "Hyperlipidaemia, cardiovascular risk reduction.",
    contraindications: "Active liver disease, pregnancy.",
  },
  {
    name: "Simvastatin",
    genericName: "simvastatin",
    ingredients: ["simvastatin"],
    atcCode: "C10AA01",
    drugClass: "Statin (HMG-CoA reductase inhibitor)",
    forms: ["tablet"],
    strengths: ["10 mg", "20 mg", "40 mg"],
    indications: "Hyperlipidaemia, cardiovascular risk reduction.",
    contraindications: "Active liver disease, pregnancy.",
  },

  // --- Antithrombotic ---
  {
    name: "Aspirin",
    genericName: "acetylsalicylic acid",
    ingredients: ["aspirin"],
    atcCode: "B01AC06",
    drugClass: "Antiplatelet / NSAID",
    forms: ["tablet"],
    strengths: ["75 mg", "150 mg", "300 mg"],
    indications: "Secondary prevention of cardiovascular events; analgesia at higher doses.",
    cautions: "GI bleeding risk; avoid in children (Reye's syndrome).",
  },
  {
    name: "Clopidogrel",
    genericName: "clopidogrel",
    ingredients: ["clopidogrel"],
    atcCode: "B01AC04",
    drugClass: "Antiplatelet",
    forms: ["tablet"],
    strengths: ["75 mg"],
    indications: "Acute coronary syndrome, secondary prevention.",
    cautions: "Bleeding risk.",
  },
  {
    name: "Warfarin",
    genericName: "warfarin",
    ingredients: ["warfarin"],
    atcCode: "B01AA03",
    drugClass: "Vitamin-K antagonist anticoagulant",
    forms: ["tablet"],
    strengths: ["1 mg", "3 mg", "5 mg"],
    indications: "Anticoagulation in atrial fibrillation, VTE.",
    cautions: "Narrow therapeutic index; monitor INR; many drug and food interactions.",
    contraindications: "Pregnancy, active bleeding.",
  },

  // --- Analgesics / NSAIDs ---
  {
    name: "Paracetamol",
    genericName: "paracetamol",
    ingredients: ["paracetamol"],
    atcCode: "N02BE01",
    drugClass: "Analgesic / antipyretic",
    forms: ["tablet", "syrup", "suppository"],
    strengths: ["500 mg", "120 mg/5 mL"],
    indications: "Mild-to-moderate pain, fever.",
    cautions: "Hepatotoxic in overdose; caution in hepatic impairment.",
  },
  {
    name: "Ibuprofen",
    genericName: "ibuprofen",
    ingredients: ["ibuprofen"],
    atcCode: "M01AE01",
    drugClass: "NSAID",
    forms: ["tablet", "syrup"],
    strengths: ["200 mg", "400 mg"],
    indications: "Pain, inflammation, fever.",
    cautions: "GI bleeding, renal impairment, fluid retention.",
    contraindications: "Active peptic ulcer, severe heart failure.",
  },
  {
    name: "Diclofenac",
    genericName: "diclofenac",
    ingredients: ["diclofenac"],
    atcCode: "M01AB05",
    drugClass: "NSAID",
    forms: ["tablet", "injection", "gel"],
    strengths: ["25 mg", "50 mg"],
    indications: "Pain and inflammation.",
    cautions: "Cardiovascular and GI risk.",
    contraindications: "Active peptic ulcer, severe heart failure.",
  },

  // --- Diabetes ---
  {
    name: "Metformin",
    genericName: "metformin",
    ingredients: ["metformin"],
    atcCode: "A10BA02",
    drugClass: "Biguanide",
    forms: ["tablet"],
    strengths: ["500 mg", "850 mg", "1000 mg"],
    indications: "Type 2 diabetes mellitus.",
    cautions: "Withhold in renal impairment; risk of lactic acidosis.",
  },
  {
    name: "Glibenclamide",
    genericName: "glibenclamide",
    ingredients: ["glibenclamide"],
    atcCode: "A10BB01",
    drugClass: "Sulfonylurea",
    forms: ["tablet"],
    strengths: ["5 mg"],
    indications: "Type 2 diabetes mellitus.",
    cautions: "Risk of hypoglycaemia, especially in the elderly.",
  },

  // --- Antimicrobials ---
  {
    name: "Amoxicillin",
    genericName: "amoxicillin",
    ingredients: ["amoxicillin"],
    atcCode: "J01CA04",
    drugClass: "Penicillin antibiotic",
    forms: ["capsule", "syrup"],
    strengths: ["250 mg", "500 mg"],
    indications: "Respiratory, urinary and other bacterial infections.",
    contraindications: "Penicillin hypersensitivity.",
  },
  {
    name: "Co-amoxiclav",
    genericName: "amoxicillin + clavulanic acid",
    ingredients: ["amoxicillin", "clavulanic acid"],
    atcCode: "J01CR02",
    drugClass: "Penicillin + beta-lactamase inhibitor",
    forms: ["tablet", "syrup"],
    strengths: ["625 mg", "1 g"],
    indications: "Infections caused by beta-lactamase-producing organisms.",
    contraindications: "Penicillin hypersensitivity.",
  },
  {
    name: "Azithromycin",
    genericName: "azithromycin",
    ingredients: ["azithromycin"],
    atcCode: "J01FA10",
    drugClass: "Macrolide antibiotic",
    forms: ["tablet", "syrup"],
    strengths: ["250 mg", "500 mg"],
    indications: "Respiratory and genital infections.",
    cautions: "QT prolongation.",
  },
  {
    name: "Ciprofloxacin",
    genericName: "ciprofloxacin",
    ingredients: ["ciprofloxacin"],
    atcCode: "J01MA02",
    drugClass: "Fluoroquinolone antibiotic",
    forms: ["tablet"],
    strengths: ["250 mg", "500 mg"],
    indications: "Urinary, GI and respiratory infections.",
    cautions: "Tendon rupture risk; QT prolongation.",
  },
  {
    name: "Metronidazole",
    genericName: "metronidazole",
    ingredients: ["metronidazole"],
    atcCode: "J01XD01",
    drugClass: "Nitroimidazole antimicrobial",
    forms: ["tablet", "injection"],
    strengths: ["200 mg", "400 mg"],
    indications: "Anaerobic and protozoal infections.",
    cautions: "Avoid alcohol (disulfiram-like reaction).",
  },

  // --- GI / Respiratory / Endocrine / other ---
  {
    name: "Omeprazole",
    genericName: "omeprazole",
    ingredients: ["omeprazole"],
    atcCode: "A02BC01",
    drugClass: "Proton-pump inhibitor",
    forms: ["capsule"],
    strengths: ["20 mg", "40 mg"],
    indications: "Peptic ulcer disease, GORD.",
  },
  {
    name: "Salbutamol",
    genericName: "salbutamol",
    ingredients: ["salbutamol"],
    atcCode: "R03AC02",
    drugClass: "Short-acting beta-2 agonist",
    forms: ["inhaler", "nebuliser solution"],
    strengths: ["100 mcg/dose"],
    indications: "Asthma, COPD (bronchodilation).",
  },
  {
    name: "Prednisolone",
    genericName: "prednisolone",
    ingredients: ["prednisolone"],
    atcCode: "H02AB06",
    drugClass: "Corticosteroid",
    forms: ["tablet"],
    strengths: ["5 mg"],
    indications: "Inflammatory and allergic conditions.",
    cautions: "Do not stop abruptly after prolonged use; hyperglycaemia.",
  },
  {
    name: "Levothyroxine",
    genericName: "levothyroxine",
    ingredients: ["levothyroxine"],
    atcCode: "H03AA01",
    drugClass: "Thyroid hormone",
    forms: ["tablet"],
    strengths: ["25 mcg", "50 mcg", "100 mcg"],
    indications: "Hypothyroidism.",
  },
  {
    name: "Amitriptyline",
    genericName: "amitriptyline",
    ingredients: ["amitriptyline"],
    atcCode: "N06AA09",
    drugClass: "Tricyclic antidepressant",
    forms: ["tablet"],
    strengths: ["10 mg", "25 mg"],
    indications: "Depression, neuropathic pain.",
    cautions: "Anticholinergic effects; caution in cardiac disease.",
  },
];

export const SEED_INTERACTIONS: SeedInteraction[] = [
  {
    a: "warfarin",
    b: "aspirin",
    severity: "major",
    mechanism: "Additive antiplatelet/anticoagulant effect.",
    advice: "Avoid combination unless specifically indicated; monitor for bleeding.",
  },
  {
    a: "warfarin",
    b: "ibuprofen",
    severity: "major",
    mechanism: "NSAID adds bleeding risk and can displace warfarin.",
    advice: "Avoid NSAIDs; use paracetamol for analgesia.",
  },
  {
    a: "warfarin",
    b: "diclofenac",
    severity: "major",
    mechanism: "NSAID increases GI bleeding risk with anticoagulant.",
    advice: "Avoid; prefer paracetamol.",
  },
  {
    a: "warfarin",
    b: "metronidazole",
    severity: "major",
    mechanism: "Inhibits warfarin metabolism, raising INR.",
    advice: "Monitor INR closely; consider dose reduction.",
  },
  {
    a: "warfarin",
    b: "ciprofloxacin",
    severity: "moderate",
    mechanism: "May potentiate anticoagulant effect.",
    advice: "Monitor INR during and after the course.",
  },
  {
    a: "warfarin",
    b: "azithromycin",
    severity: "moderate",
    mechanism: "Macrolides can raise INR.",
    advice: "Monitor INR.",
  },
  {
    a: "aspirin",
    b: "ibuprofen",
    severity: "moderate",
    mechanism: "Ibuprofen can block aspirin's antiplatelet effect and adds GI risk.",
    advice: "Separate dosing; avoid regular concurrent use.",
  },
  {
    a: "enalapril",
    b: "spironolactone",
    severity: "moderate",
    mechanism: "Both raise serum potassium.",
    advice: "Monitor potassium and renal function.",
  },
  {
    a: "ramipril",
    b: "spironolactone",
    severity: "moderate",
    mechanism: "Both raise serum potassium.",
    advice: "Monitor potassium and renal function.",
  },
  {
    a: "enalapril",
    b: "ibuprofen",
    severity: "moderate",
    mechanism: "NSAID reduces antihypertensive effect and can impair renal function.",
    advice: "Monitor blood pressure and renal function; avoid chronic use.",
  },
  {
    a: "digoxin",
    b: "furosemide",
    severity: "moderate",
    mechanism: "Diuretic-induced hypokalaemia potentiates digoxin toxicity.",
    advice: "Monitor potassium and for signs of digoxin toxicity.",
  },
  {
    a: "amlodipine",
    b: "simvastatin",
    severity: "moderate",
    mechanism: "Amlodipine raises simvastatin levels, increasing myopathy risk.",
    advice: "Limit simvastatin to 20 mg daily with amlodipine.",
  },
  {
    a: "clopidogrel",
    b: "omeprazole",
    severity: "moderate",
    mechanism: "Omeprazole may reduce activation of clopidogrel.",
    advice: "Consider pantoprazole as an alternative PPI.",
  },
];
