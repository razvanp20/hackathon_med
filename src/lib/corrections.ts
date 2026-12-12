import { CorrectionStats, StructuredConsultation } from "@/types";
import { normalizeIcd10 } from "@/data/icd10";

export const SECTION_LABELS = {
  anamneza: "Anamneză",
  examen_obiectiv: "Examen obiectiv",
  diagnostic_prezumtiv: "Diagnostic prezumtiv",
  plan_terapeutic: "Plan terapeutic",
} as const;

export type SectionKey = keyof typeof SECTION_LABELS;

export const SECTION_KEYS = Object.keys(SECTION_LABELS) as SectionKey[];

// Spațiile în plus nu contează ca o corectură
const same = (a: string, b: string) =>
  a.trim().replace(/\s+/g, " ") === b.trim().replace(/\s+/g, " ");

export function isSectionModified(
  ai: StructuredConsultation,
  final: Pick<StructuredConsultation, SectionKey>,
  key: SectionKey,
): boolean {
  return !same(ai[key] ?? "", final[key] ?? "");
}

/** Compară propunerea AI cu fișa validată de medic. */
export function computeCorrections(
  ai: StructuredConsultation,
  final: StructuredConsultation,
): CorrectionStats {
  const aiIcd = new Set(ai.coduri_icd10.map((c) => normalizeIcd10(c.cod)));
  const finalIcd = new Set(final.coduri_icd10.map((c) => normalizeIcd10(c.cod)));
  const finalSnomed = new Set(final.coduri_snomed.map((c) => c.cod.trim()));

  return {
    sectiuniModificate: SECTION_KEYS.filter((k) =>
      isSectionModified(ai, final, k),
    ).map((k) => SECTION_LABELS[k]),
    icdEliminate: [...aiIcd].filter((c) => !finalIcd.has(c)),
    icdAdaugate: [...finalIcd].filter((c) => !aiIcd.has(c)),
    snomedEliminate: ai.coduri_snomed
      .map((c) => c.cod.trim())
      .filter((c) => !finalSnomed.has(c)),
    entitatiEliminate: Math.max(
      0,
      ai.entitati_clinice.length - final.entitati_clinice.length,
    ),
  };
}

export function hasCorrections(c: CorrectionStats): boolean {
  return (
    c.sectiuniModificate.length > 0 ||
    c.icdEliminate.length > 0 ||
    c.icdAdaugate.length > 0 ||
    c.snomedEliminate.length > 0 ||
    c.entitatiEliminate > 0
  );
}

/** Rezumat pe un rând, ex. „2 secțiuni modificate · 1 cod ICD-10 adăugat” */
export function summarizeCorrections(c: CorrectionStats): string {
  if (!hasCorrections(c)) return "Acceptat fără modificări";
  const parts: string[] = [];
  const n = (count: number, one: string, many: string) =>
    `${count} ${count === 1 ? one : many}`;
  if (c.sectiuniModificate.length)
    parts.push(n(c.sectiuniModificate.length, "secțiune modificată", "secțiuni modificate"));
  if (c.icdEliminate.length)
    parts.push(n(c.icdEliminate.length, "cod ICD-10 eliminat", "coduri ICD-10 eliminate"));
  if (c.icdAdaugate.length)
    parts.push(n(c.icdAdaugate.length, "cod ICD-10 adăugat", "coduri ICD-10 adăugate"));
  if (c.snomedEliminate.length)
    parts.push(n(c.snomedEliminate.length, "cod SNOMED eliminat", "coduri SNOMED eliminate"));
  if (c.entitatiEliminate)
    parts.push(n(c.entitatiEliminate, "entitate eliminată", "entități eliminate"));
  return parts.join(" · ");
}
