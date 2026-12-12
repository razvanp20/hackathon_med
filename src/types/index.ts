export interface ClinicalEntity {
  termen: string;
  categorie: "simptom" | "medicament" | "analiza" | "afectiune";
}

export interface Icd10Code {
  cod: string;
  descriere: string;
  incredere: number;
  /** "medic" = adăugat manual la validare; lipsă sau "ai" = propus de AI */
  sursa?: "ai" | "medic";
}

export interface SnomedCode {
  cod: string;
  termen: string;
}

export interface UncertainPassage {
  text: string;
  motiv: string;
  sectiune: "anamneza" | "examen_obiectiv" | "diagnostic_prezumtiv" | "plan_terapeutic";
}

export interface StructuredConsultation {
  anamneza: string;
  examen_obiectiv: string;
  diagnostic_prezumtiv: string;
  plan_terapeutic: string;
  entitati_clinice: ClinicalEntity[];
  coduri_icd10: Icd10Code[];
  coduri_snomed: SnomedCode[];
  pasaje_incerte: UncertainPassage[];
}

export interface ConsultationRecord {
  id: string;
  data: string;
  transcript: string;
  structured: StructuredConsultation;
  validated: boolean;
  audioDeleted: boolean;
  /** Ce a schimbat medicul față de propunerea AI (lipsește la fișele salvate înainte) */
  corectii?: CorrectionStats;
}

export interface CorrectionStats {
  /** Denumirile secțiunilor al căror text a fost modificat de medic */
  sectiuniModificate: string[];
  icdEliminate: string[];
  icdAdaugate: string[];
  snomedEliminate: string[];
  entitatiEliminate: number;
}