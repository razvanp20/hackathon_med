import { ConsultationRecord } from "@/types";
import { checkIcd10 } from "@/data/icd10";
import { SECTION_KEYS, SECTION_LABELS, summarizeCorrections } from "./corrections";

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const paragraph = (s: string) =>
  s.trim()
    ? escapeHtml(s).replace(/\n/g, "<br>")
    : '<span class="empty">Nu a fost consemnat.</span>';

export function buildRecordHtml(record: ConsultationRecord): string {
  const s = record.structured;
  const date = new Date(record.data).toLocaleString("ro-RO", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const sections = SECTION_KEYS.map(
    (k) => `<h2>${SECTION_LABELS[k]}</h2><p>${paragraph(s[k] ?? "")}</p>`,
  ).join("");

  const icdRows = s.coduri_icd10.length
    ? s.coduri_icd10
        .map((c) => {
          const { status, entry } = checkIcd10(c.cod);
          const note =
            c.sursa === "medic"
              ? "adăugat de medic"
              : status === "verificat"
                ? "propus de AI, confirmat"
                : "propus de AI, de verificat în nomenclator";
          return `<tr><td class="code">${escapeHtml(c.cod)}</td><td>${escapeHtml(entry?.descriere ?? c.descriere)}</td><td class="note">${note}</td></tr>`;
        })
        .join("")
    : '<tr><td colspan="3" class="empty">Niciun cod</td></tr>';

  const snomed = s.coduri_snomed.length
    ? s.coduri_snomed
        .map((c) => `${escapeHtml(c.cod)} – ${escapeHtml(c.termen)}`)
        .join("<br>")
    : '<span class="empty">Niciun cod</span>';

  const entities = s.entitati_clinice.length
    ? s.entitati_clinice
        .map((e) => `${escapeHtml(e.termen)} <span class="note">(${escapeHtml(e.categorie)})</span>`)
        .join(", ")
    : '<span class="empty">—</span>';

  const corrections = record.corectii
    ? `<p><strong>Corecturi față de propunerea AI:</strong> ${escapeHtml(summarizeCorrections(record.corectii))}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="utf-8">
<title>Fișă de consultație – ${escapeHtml(date)}</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #111; max-width: 760px; margin: 32px auto; padding: 0 24px; line-height: 1.5; font-size: 14px; }
  header { border-bottom: 2px solid #111; padding-bottom: 8px; margin-bottom: 16px; }
  h1 { font-size: 22px; margin: 0; }
  h2 { font-size: 15px; margin: 18px 0 4px; text-transform: uppercase; letter-spacing: .03em; color: #333; }
  p { margin: 0 0 8px; }
  table { width: 100%; border-collapse: collapse; }
  td { border-bottom: 1px solid #ddd; padding: 4px 6px; vertical-align: top; }
  .code { font-weight: 700; white-space: nowrap; width: 70px; }
  .note { color: #666; font-size: 12px; }
  .empty { color: #888; font-style: italic; }
  .meta { color: #444; font-size: 13px; }
  footer { margin-top: 28px; border-top: 1px solid #999; padding-top: 10px; font-size: 12px; color: #444; }
  .sign { margin-top: 36px; display: flex; justify-content: space-between; }
  .actions { margin-bottom: 16px; }
  @media print { .actions { display: none; } body { margin: 0 auto; } }
</style>
</head>
<body>
<div class="actions"><button onclick="window.print()">🖨️ Tipărește / salvează ca PDF</button></div>
<header>
  <h1>Fișă de consultație – medicină de familie</h1>
  <div class="meta">Data consultației: ${escapeHtml(date)} · ID fișă: ${escapeHtml(record.id.slice(0, 8))}</div>
</header>
${sections}
<h2>Coduri ICD-10</h2>
<table>${icdRows}</table>
<h2>Coduri SNOMED CT</h2>
<p>${snomed}</p>
<h2>Entități clinice</h2>
<p>${entities}</p>
<footer>
  <p>Draft generat de asistentul AI Scrib Clinic RO, verificat, corectat și validat de medic.
  ${record.audioDeleted ? "Înregistrarea audio a consultației a fost ștearsă după validare." : ""}</p>
  ${corrections}
  <div class="sign"><span>Semnătura și parafa medicului:</span><span>____________________</span></div>
</footer>
</body>
</html>`;
}

/** Deschide fișa într-o fereastră nouă și pornește dialogul de tipărire (de acolo se poate salva PDF). */
export function printRecord(record: ConsultationRecord): boolean {
  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.open();
  win.document.write(buildRecordHtml(record));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
  return true;
}

function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildFilename(record: ConsultationRecord, ext: string): string {
  const datePart = new Date(record.data).toISOString().slice(0, 10);
  const idPart = record.id.slice(0, 8);
  return `fisa-medicala-${datePart}-${idPart}.${ext}`;
}

/** Descarcă fișa medicală în format HTML (gata de deschis în browser sau salvat ca PDF). */
export function downloadRecordHtml(record: ConsultationRecord): void {
  const html = buildRecordHtml(record);
  triggerFileDownload(html, buildFilename(record, "html"), "text/html");
}

/** Descarcă fișa medicală în format text simplu (.txt) pentru copiere rapidă în SIUI / EHR. */
export function downloadRecordTxt(record: ConsultationRecord): void {
  const s = record.structured;
  const date = new Date(record.data).toLocaleString("ro-RO", {
    dateStyle: "long",
    timeStyle: "short",
  });

  const sections = SECTION_KEYS.map(
    (k) => `${SECTION_LABELS[k].toUpperCase()}\n${(s[k] ?? "").trim() || "Nu a fost consemnat."}`,
  ).join("\n\n");

  const icd = s.coduri_icd10.length
    ? s.coduri_icd10
        .map((c) => {
          const { entry } = checkIcd10(c.cod);
          return `- ${c.cod}: ${entry?.descriere ?? c.descriere}`;
        })
        .join("\n")
    : "Niciun cod";

  const snomed = s.coduri_snomed.length
    ? s.coduri_snomed.map((c) => `- ${c.cod}: ${c.termen}`).join("\n")
    : "Niciun cod";

  const entities = s.entitati_clinice.length
    ? s.entitati_clinice.map((e) => `${e.termen} (${e.categorie})`).join(", ")
    : "—";

  const txt = [
    "FIȘĂ DE CONSULTAȚIE – MEDICINĂ DE FAMILIE",
    `Data consultației: ${date}`,
    `ID fișă: ${record.id.slice(0, 8)}`,
    "=".repeat(50),
    "",
    sections,
    "",
    "CODURI ICD-10",
    icd,
    "",
    "CODURI SNOMED CT",
    snomed,
    "",
    "ENTITĂȚI CLINICE",
    entities,
    "",
    "=".repeat(50),
    "Draft generat de asistentul AI Scrib Clinic RO, verificat și validat de medic.",
    record.audioDeleted
      ? "Înregistrarea audio a consultației a fost ștearsă după validare (GDPR)."
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  triggerFileDownload(txt, buildFilename(record, "txt"), "text/plain");
}

/** Generează și descarcă Dosarul Medical Complet al pacientului (.html). */
export function downloadPatientDossierHtml(
  patient: {
    nume: string;
    cnp: string;
    cardNumber: string;
    varsta: number;
    sex: string;
    grupaSanguina: string;
    alergii: string[];
    boliCronice: { cod: string; denumire: string }[];
    medicatieCurenta: string[];
  },
  records: ConsultationRecord[],
): void {
  const consultationsHtml = records.length
    ? records
        .map((rec) => {
          const d = new Date(rec.data).toLocaleString("ro-RO", {
            dateStyle: "long",
            timeStyle: "short",
          });
          const s = rec.structured;
          const icds = s.coduri_icd10
            .map((c) => `<strong>${escapeHtml(c.cod)}</strong> (${escapeHtml(c.descriere)})`)
            .join(", ");
          return `
            <div class="visit">
              <div class="visit-head">
                <span>📅 ${escapeHtml(d)}</span>
                <span>ID: ${escapeHtml(rec.id.slice(0, 8))}</span>
              </div>
              <p><strong>Diagnostic:</strong> ${paragraph(s.diagnostic_prezumtiv)}</p>
              <p><strong>Anamneză:</strong> ${paragraph(s.anamneza)}</p>
              <p><strong>Examen obiectiv:</strong> ${paragraph(s.examen_obiectiv)}</p>
              <p><strong>Plan terapeutic:</strong> ${paragraph(s.plan_terapeutic)}</p>
              ${icds ? `<p><strong>Coduri ICD-10:</strong> ${icds}</p>` : ""}
            </div>
          `;
        })
        .join("")
    : '<p class="empty">Nu există consultații înregistrate.</p>';

  const html = `<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="utf-8">
<title>Dosar Medical – ${escapeHtml(patient.nume)}</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #111; max-width: 820px; margin: 32px auto; padding: 0 24px; line-height: 1.5; font-size: 14px; }
  header { border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 20px; }
  h1 { font-size: 22px; margin: 0 0 4px; color: #0f766e; }
  h2 { font-size: 15px; margin: 20px 0 8px; text-transform: uppercase; letter-spacing: .04em; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; background: #f8fafc; padding: 12px 16px; border-radius: 8px; border: 1px solid #e2e8f0; }
  .allergy { color: #b91c1c; font-weight: 600; }
  .visit { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 16px; margin-bottom: 14px; page-break-inside: avoid; }
  .visit-head { display: flex; justify-content: space-between; font-weight: 700; color: #0f766e; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 8px; font-size: 13px; }
  .empty { color: #64748b; font-style: italic; }
  .actions { margin-bottom: 16px; }
  @media print { .actions { display: none; } body { margin: 0 auto; } }
</style>
</head>
<body>
<div class="actions"><button onclick="window.print()">🖨️ Tipărește / salvează ca PDF</button></div>
<header>
  <h1>Dosar Medical – Medicină de Familie</h1>
  <div>Generat prin <strong>Scrib Clinic RO</strong> · ${escapeHtml(new Date().toLocaleString("ro-RO"))}</div>
</header>
<div class="grid">
  <div><strong>Pacient:</strong> ${escapeHtml(patient.nume)} (${patient.varsta} ani, ${patient.sex})</div>
  <div><strong>CNP:</strong> ${escapeHtml(patient.cnp)}</div>
  <div><strong>Card Sănătate:</strong> ${escapeHtml(patient.cardNumber)}</div>
  <div><strong>Grupa Sanguină:</strong> ${escapeHtml(patient.grupaSanguina)}</div>
  <div class="allergy"><strong>Alergii:</strong> ${escapeHtml(patient.alergii.join(", "))}</div>
  <div><strong>Boli cronice:</strong> ${escapeHtml(patient.boliCronice.map((b) => `${b.cod} ${b.denumire}`).join("; ") || "—")}</div>
</div>
<h2>Medicație cronică activă</h2>
<p>${escapeHtml(patient.medicatieCurenta.join(" · ") || "Niciuna consemnată")}</p>
<h2>Istoric consultații (${records.length})</h2>
${consultationsHtml}
</body>
</html>`;

  const safeName = patient.nume.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  triggerFileDownload(html, `dosar-medical-${safeName}.html`, "text/html");
}
