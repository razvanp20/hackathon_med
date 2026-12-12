"use client";

import { useState, useCallback, useEffect } from "react";
import {
  StructuredConsultation,
  ClinicalEntity,
  Icd10Code,
  SnomedCode,
  ConsultationRecord,
} from "@/types";
import {
  checkIcd10,
  normalizeIcd10,
  searchIcd10,
  Icd10Entry,
} from "@/data/icd10";
import {
  SectionKey,
  computeCorrections,
  hasCorrections,
  isSectionModified,
  summarizeCorrections,
} from "@/lib/corrections";
import {
  printRecord,
  downloadRecordHtml,
  downloadRecordTxt,
} from "@/lib/printRecord";

interface ValidationFormProps {
  structured: StructuredConsultation | null;
  onSave: (record: ConsultationRecord) => void;
  onAudioDeleted: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  simptom: "bg-blue-100 text-blue-800 border-blue-200",
  medicament: "bg-green-100 text-green-800 border-green-200",
  analiza: "bg-purple-100 text-purple-800 border-purple-200",
  afectiune: "bg-orange-100 text-orange-800 border-orange-200",
};

const ICD_STATUS_STYLE = {
  verificat: {
    chip: "border-green-300 bg-green-50 text-green-900",
    badge: "bg-green-600 text-white",
    label: "✓ în nomenclator",
    title: "Codul există în lista ICD-10 locală",
  },
  neverificat: {
    chip: "border-amber-300 bg-amber-50 text-amber-900",
    badge: "bg-amber-500 text-white",
    label: "? neverificat",
    title:
      "Codul nu e în lista locală de coduri frecvente – verificați-l în nomenclatorul oficial",
  },
  format_invalid: {
    chip: "border-red-300 bg-red-50 text-red-900",
    badge: "bg-red-600 text-white",
    label: "✕ format invalid",
    title: "Nu are forma unui cod ICD-10 (ex. I10, E11.9) – probabil inventat",
  },
} as const;

export function ValidationForm({
  structured,
  onSave,
  onAudioDeleted,
}: ValidationFormProps) {
  const [fields, setFields] = useState({
    anamneza: "",
    examen_obiectiv: "",
    diagnostic_prezumtiv: "",
    plan_terapeutic: "",
  });

  const [confirmedEntities, setConfirmedEntities] = useState<ClinicalEntity[]>(
    [],
  );
  const [confirmedIcd10, setConfirmedIcd10] = useState<Icd10Code[]>([]);
  const [confirmedSnomed, setConfirmedSnomed] = useState<SnomedCode[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );
  // Indicii (din structured.pasaje_incerte) pe care medicul i-a bifat ca verificați
  const [checkedPassages, setCheckedPassages] = useState<Set<number>>(
    () => new Set(),
  );
  const [isSaved, setIsSaved] = useState(false);
  const [savedRecord, setSavedRecord] = useState<ConsultationRecord | null>(
    null,
  );
  const [icdQuery, setIcdQuery] = useState("");

  // Resincronizează starea locală când sosește un `structured` nou
  useEffect(() => {
    if (!structured) {
      setFields({
        anamneza: "",
        examen_obiectiv: "",
        diagnostic_prezumtiv: "",
        plan_terapeutic: "",
      });
      setConfirmedEntities([]);
      setConfirmedIcd10([]);
      setConfirmedSnomed([]);
      setValidationMessage(null);
      setCheckedPassages(new Set());
      setIsSaved(false);
      setSavedRecord(null);
      setIcdQuery("");
      return;
    }
    setFields({
      anamneza: structured.anamneza ?? "",
      examen_obiectiv: structured.examen_obiectiv ?? "",
      diagnostic_prezumtiv: structured.diagnostic_prezumtiv ?? "",
      plan_terapeutic: structured.plan_terapeutic ?? "",
    });
    setConfirmedEntities(structured.entitati_clinice ?? []);
    setConfirmedIcd10(structured.coduri_icd10 ?? []);
    setConfirmedSnomed(structured.coduri_snomed ?? []);
    setValidationMessage(null);
    setCheckedPassages(new Set());
    setIsSaved(false);
    setSavedRecord(null);
    setIcdQuery("");
  }, [structured]);

  const togglePassage = useCallback((index: number) => {
    setCheckedPassages((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }, []);

  const totalPassages = structured?.pasaje_incerte?.length ?? 0;
  const remainingPassages = totalPassages - checkedPassages.size;
  const canValidate = !!structured && remainingPassages === 0 && !isSaved;

  const updateField = useCallback((key: keyof typeof fields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  }, []);

  const removeEntity = useCallback((index: number) => {
    setConfirmedEntities((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const removeIcd10 = useCallback((index: number) => {
    setConfirmedIcd10((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const addIcd10 = useCallback((entry: Icd10Entry) => {
    setConfirmedIcd10((prev) =>
      prev.some((c) => normalizeIcd10(c.cod) === entry.cod)
        ? prev
        : [
            ...prev,
            {
              cod: entry.cod,
              descriere: entry.descriere,
              incredere: 1,
              sursa: "medic",
            },
          ],
    );
    setIcdQuery("");
  }, []);

  const removeSnomed = useCallback((index: number) => {
    setConfirmedSnomed((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleValidate = useCallback(() => {
    if (!canValidate || !structured) return;

    const finalStructured: StructuredConsultation = {
      anamneza: fields.anamneza,
      examen_obiectiv: fields.examen_obiectiv,
      diagnostic_prezumtiv: fields.diagnostic_prezumtiv,
      plan_terapeutic: fields.plan_terapeutic,
      entitati_clinice: confirmedEntities,
      coduri_icd10: confirmedIcd10,
      coduri_snomed: confirmedSnomed,
      pasaje_incerte: structured.pasaje_incerte,
    };

    const record: ConsultationRecord = {
      id: crypto.randomUUID(),
      data: new Date().toISOString(),
      transcript: "",
      structured: finalStructured,
      validated: true,
      audioDeleted: true,
      corectii: computeCorrections(structured, finalStructured),
    };

    setIsValidating(true);
    setValidationMessage(null);

    setTimeout(() => {
      onSave(record);
      onAudioDeleted();
      setIsValidating(false);
      setIsSaved(true);
      setSavedRecord(record);
      downloadRecordHtml(record);
      setValidationMessage(
        "Înregistrarea audio a fost ștearsă definitiv. Fișa a fost validată, salvată conform GDPR și descărcată.",
      );
    }, 800);
  }, [
    canValidate,
    fields,
    confirmedEntities,
    confirmedIcd10,
    confirmedSnomed,
    structured,
    onSave,
    onAudioDeleted,
  ]);

  const handlePrint = useCallback(() => {
    if (savedRecord && !printRecord(savedRecord)) {
      alert(
        "Browserul a blocat fereastra nouă. Permiteți ferestrele pop-up pentru această pagină și încercați din nou.",
      );
    }
  }, [savedRecord]);

  if (!structured) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
        <p className="text-sm text-gray-500">
          Fișa de consultație va apărea aici după structurare.
        </p>
      </div>
    );
  }

  // Grupare pasaje incerte pe secțiuni, pentru afișare sub fiecare textarea
  const passagesBySection: Record<
    SectionKey,
    { text: string; motiv: string; index: number }[]
  > = {
    anamneza: [],
    examen_obiectiv: [],
    diagnostic_prezumtiv: [],
    plan_terapeutic: [],
  };
  // Pasajele cu secțiune necunoscută nu au voie să dispară: le punem la anamneză,
  // altfel medicul nu le-ar putea bifa și validarea ar rămâne blocată.
  structured.pasaje_incerte.forEach((p, index) => {
    const key = (
      p.sectiune in passagesBySection ? p.sectiune : "anamneza"
    ) as SectionKey;
    passagesBySection[key].push({ text: p.text, motiv: p.motiv, index });
  });

  const icdResults = searchIcd10(icdQuery);
  const icdCounts = confirmedIcd10.reduce(
    (acc, c) => {
      acc[checkIcd10(c.cod).status]++;
      return acc;
    },
    { verificat: 0, neverificat: 0, format_invalid: 0 },
  );

  const renderSection = (key: SectionKey, label: string, rows: number) => {
    const passages = passagesBySection[key];
    const unchecked = passages.filter((p) => !checkedPassages.has(p.index));
    const hasUncertain = unchecked.length > 0;
    const modified = isSectionModified(structured, fields, key);
    return (
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
          {label}
          {hasUncertain && (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              ⚠️ {unchecked.length} de verificat
            </span>
          )}
          {passages.length > 0 && !hasUncertain && (
            <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800">
              ✓ verificat
            </span>
          )}
          {modified && (
            <span
              className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800"
              title="Textul diferă de propunerea AI"
            >
              ✎ corectat de medic
            </span>
          )}
        </label>
        <textarea
          value={fields[key]}
          onChange={(e) => updateField(key, e.target.value)}
          readOnly={isSaved}
          rows={rows}
          className={`w-full rounded-lg border p-3 text-sm outline-none transition-all focus:ring-2 ${
            hasUncertain
              ? "border-amber-300 bg-amber-50/40 focus:ring-amber-400"
              : "border-gray-300 focus:ring-blue-500 focus:border-blue-500"
          }`}
        />
        {passages.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {passages.map((p) => {
              const checked = checkedPassages.has(p.index);
              return (
                <li
                  key={p.index}
                  className={`rounded-md border p-2 text-xs transition-colors ${
                    checked
                      ? "border-green-200 bg-green-50"
                      : "border-amber-200 bg-amber-50"
                  }`}
                >
                  <p
                    className={`font-medium ${checked ? "text-green-800 line-through decoration-green-400" : "text-amber-800"}`}
                  >
                    &ldquo;{p.text}&rdquo;
                  </p>
                  <p
                    className={`mt-0.5 ${checked ? "text-green-700" : "text-amber-700"}`}
                  >
                    <strong>Motiv:</strong> {p.motiv}
                  </p>
                  <label className="mt-1.5 flex cursor-pointer items-center gap-2 font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isSaved}
                      onChange={() => togglePassage(p.index)}
                      className="h-4 w-4 accent-green-600"
                    />
                    Am verificat și, dacă era cazul, am corectat textul
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  };

  const corrections = savedRecord?.corectii;

  return (
    <div className="space-y-5 text-gray-900">
      <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
        📋 Fișa de consultație
      </h2>

      <div className="grid grid-cols-1 gap-4">
        {renderSection("anamneza", "Anamneză", 4)}
        {renderSection("examen_obiectiv", "Examen obiectiv", 4)}
        {renderSection("diagnostic_prezumtiv", "Diagnostic prezumtiv", 3)}
        {renderSection("plan_terapeutic", "Plan terapeutic", 4)}
      </div>

      <div>
        <h3 className="text-sm font-bold text-gray-800 mb-2">
          Entități clinice
        </h3>
        <div className="flex flex-wrap gap-2">
          {confirmedEntities.map((entity, idx) => (
            <div
              key={idx}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${
                CATEGORY_COLORS[entity.categorie] ??
                "bg-gray-100 text-gray-800 border-gray-200"
              }`}
            >
              <span>{entity.termen}</span>
              <span className="text-xs opacity-70">{entity.categorie}</span>
              {!isSaved && (
                <button
                  onClick={() => removeEntity(idx)}
                  className="text-amber-600 hover:text-amber-800"
                  aria-label={`Elimină entitatea ${entity.termen}`}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {confirmedEntities.length === 0 && (
            <span className="text-xs italic text-gray-400">
              Nicio entitate identificată
            </span>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-gray-800 mb-1">Coduri ICD-10</h3>
        <p className="mb-2 text-xs text-gray-500">
          Codurile propuse de AI sunt comparate cu o listă locală de coduri
          ICD-10 frecvente în medicina de familie.
          {icdCounts.neverificat + icdCounts.format_invalid > 0 && (
            <span className="font-semibold text-amber-700">
              {" "}
              {icdCounts.neverificat + icdCounts.format_invalid} cod(uri)
              necesită verificare.
            </span>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {confirmedIcd10.map((code, idx) => {
            const { status, entry } = checkIcd10(code.cod);
            const style = ICD_STATUS_STYLE[status];
            return (
              <div
                key={`${code.cod}-${idx}`}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${style.chip}`}
              >
                <span className="font-bold">{code.cod}</span>
                <span>{entry?.descriere ?? code.descriere}</span>
                {code.sursa === "medic" ? (
                  <span className="text-xs opacity-70">adăugat de medic</span>
                ) : (
                  <span className="text-xs opacity-70">
                    AI {Math.round(code.incredere * 100)}%
                  </span>
                )}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${style.badge}`}
                  title={style.title}
                >
                  {style.label}
                </span>
                {!isSaved && (
                  <button
                    onClick={() => removeIcd10(idx)}
                    className="opacity-60 hover:opacity-100"
                    aria-label={`Elimină codul ${code.cod}`}
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
          {confirmedIcd10.length === 0 && (
            <span className="text-xs italic text-gray-400">
              Niciun cod ICD-10
            </span>
          )}
        </div>

        {!isSaved && (
          <div className="relative mt-3">
            <input
              type="text"
              value={icdQuery}
              onChange={(e) => setIcdQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && icdResults[0]) {
                  e.preventDefault();
                  addIcd10(icdResults[0]);
                }
                if (e.key === "Escape") setIcdQuery("");
              }}
              placeholder="➕ Adaugă cod ICD-10: caută după cod sau denumire (ex. „J20” sau „bronșită”)"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
              aria-label="Caută cod ICD-10"
            />
            {icdQuery.trim() && (
              <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                {icdResults.map((entry) => {
                  const already = confirmedIcd10.some(
                    (c) => normalizeIcd10(c.cod) === entry.cod,
                  );
                  return (
                    <li key={entry.cod}>
                      <button
                        type="button"
                        disabled={already}
                        onClick={() => addIcd10(entry)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-blue-50 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-white"
                      >
                        <span className="w-14 font-bold">{entry.cod}</span>
                        <span className="flex-1">{entry.descriere}</span>
                        {already && (
                          <span className="text-xs text-gray-500">
                            deja în fișă
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
                {icdResults.length === 0 && (
                  <li className="px-3 py-2 text-sm italic text-gray-500">
                    Niciun cod găsit în lista locală.
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-bold text-gray-800 mb-2">
          Coduri SNOMED CT propuse
        </h3>
        <div className="flex flex-wrap gap-2">
          {confirmedSnomed.map((code, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800"
            >
              <span className="font-bold">{code.cod}</span>
              <span>{code.termen}</span>
              {!isSaved && (
                <button
                  onClick={() => removeSnomed(idx)}
                  className="text-indigo-600 hover:text-indigo-800"
                  aria-label={`Elimină codul ${code.cod}`}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {confirmedSnomed.length === 0 && (
            <span className="text-xs italic text-gray-400">
              Niciun cod SNOMED propus
            </span>
          )}
        </div>
      </div>

      {remainingPassages > 0 && !isSaved && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-800">
          ⚠️ Mai ai {remainingPassages}{" "}
          {remainingPassages === 1 ? "pasaj incert" : "pasaje incerte"} de
          verificat înainte de validare.
        </div>
      )}

      <button
        onClick={handleValidate}
        disabled={isValidating || !canValidate}
        className={`w-full rounded-xl px-6 py-4 font-bold text-white transition-all shadow-lg ${
          isValidating || !canValidate
            ? "cursor-not-allowed bg-gray-400"
            : "bg-green-600 hover:bg-green-700 hover:shadow-xl"
        }`}
      >
        {isValidating
          ? "Validare în curs..."
          : isSaved
            ? "✅ Fișă validată și salvată"
            : "✅ Validează fișa și șterge înregistrarea audio"}
      </button>

      {validationMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
          {validationMessage}
        </div>
      )}

      {corrections && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <h3 className="mb-2 font-bold">
            ✎ Corecturile medicului față de propunerea AI
          </h3>
          {hasCorrections(corrections) ? (
            <ul className="list-disc space-y-1 pl-5">
              {corrections.sectiuniModificate.length > 0 && (
                <li>
                  Secțiuni modificate ({corrections.sectiuniModificate.length}{" "}
                  din 4): {corrections.sectiuniModificate.join(", ")}
                </li>
              )}
              {corrections.icdEliminate.length > 0 && (
                <li>
                  Coduri ICD-10 eliminate: {corrections.icdEliminate.join(", ")}
                </li>
              )}
              {corrections.icdAdaugate.length > 0 && (
                <li>
                  Coduri ICD-10 adăugate de medic:{" "}
                  {corrections.icdAdaugate.join(", ")}
                </li>
              )}
              {corrections.snomedEliminate.length > 0 && (
                <li>
                  Coduri SNOMED eliminate:{" "}
                  {corrections.snomedEliminate.join(", ")}
                </li>
              )}
              {corrections.entitatiEliminate > 0 && (
                <li>
                  Entități clinice eliminate: {corrections.entitatiEliminate}
                </li>
              )}
            </ul>
          ) : (
            <p>Propunerea AI a fost acceptată fără modificări.</p>
          )}
          <p className="mt-2 text-xs text-blue-700">
            Rezumat: {summarizeCorrections(corrections)}
          </p>
        </div>
      )}

      {savedRecord && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-900">
              📥 Export fișă medicală validată
            </span>
            <span className="text-xs text-emerald-700 font-mono">
              ID: {savedRecord.id.slice(0, 8)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => downloadRecordHtml(savedRecord)}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-700"
            >
              ⬇️ Descarcă Fișa (.html)
            </button>
            <button
              type="button"
              onClick={() => downloadRecordTxt(savedRecord)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-2.5 text-xs font-semibold text-emerald-800 transition-all hover:bg-emerald-50"
            >
              📄 Descarcă Text (.txt)
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 transition-all hover:bg-slate-50"
            >
              🖨️ Tipărește / PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
