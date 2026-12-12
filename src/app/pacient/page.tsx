"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  DEMO_PATIENTS,
  PatientProfile,
  findPatientByIdentifier,
} from "@/data/patients";
import { useValidatedRecords } from "@/lib/recordsStore";
import {
  downloadRecordHtml,
  downloadRecordTxt,
  downloadPatientDossierHtml,
  printRecord,
} from "@/lib/printRecord";
import { ConsultationRecord } from "@/types";

export default function PacientPage() {
  const [identifier, setIdentifier] = useState("");
  const [pin, setPin] = useState("");
  const [isReadingCard, setIsReadingCard] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activePatient, setActivePatient] = useState<PatientProfile | null>(
    null,
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const localRecords = useValidatedRecords();

  const handleCardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!identifier.trim()) {
      setAuthError("Introduceți CNP-ul sau numărul cardului de sănătate.");
      return;
    }
    if (pin.trim().length < 4) {
      setAuthError("Introduceți codul PIN din 4 cifre al cardului.");
      return;
    }

    setIsReadingCard(true);
    setTimeout(() => {
      const found = findPatientByIdentifier(identifier);
      setIsReadingCard(false);
      if (!found) {
        setAuthError(
          "Pacientul nu a fost găsit în baza locală. Încercați unul dintre cardurile demo de mai jos.",
        );
        return;
      }
      setActivePatient(found);
      if (typeof window !== "undefined") {
        localStorage.setItem("scribclinic_active_patient_cnp", found.cnp);
      }
    }, 550);
  };

  const handleQuickDemo = (patient: PatientProfile) => {
    setIdentifier(patient.cnp);
    setPin("1234");
    setAuthError(null);
    setIsReadingCard(true);
    setTimeout(() => {
      setIsReadingCard(false);
      setActivePatient(patient);
      if (typeof window !== "undefined") {
        localStorage.setItem("scribclinic_active_patient_cnp", patient.cnp);
      }
    }, 450);
  };

  const handleLogout = () => {
    setActivePatient(null);
    setIdentifier("");
    setPin("");
    if (typeof window !== "undefined") {
      localStorage.removeItem("scribclinic_active_patient_cnp");
    }
  };

  const combinedRecords: ConsultationRecord[] = useMemo(() => {
    if (!activePatient) return [];
    const all = [...localRecords, ...activePatient.istoricConsultatii];
    return all.sort(
      (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime(),
    );
  }, [activePatient, localRecords]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal-600 text-white flex items-center justify-center text-xl shadow-sm">
              🪪
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Dosar Pacient · Card de Sănătate
              </h1>
              <p className="text-slate-500 text-xs">
                Scrib Clinic RO · Acces istoric medical prin autentificare CNAS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              🎙️ Înapoi la Consultație Nouă
            </Link>
            {activePatient && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors"
              >
                ⏏️ Scoate Cardul
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        {!activePatient ? (
          <div className="max-w-xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-2xl">
                  💳
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Autentificare Card Național de Sănătate
                  </h2>
                  <p className="text-xs text-slate-500">
                    Introduceți CNP-ul / seria cardului și PIN-ul pentru a accesa dosarul
                  </p>
                </div>
              </div>

              <form onSubmit={handleCardLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    CNP sau Serie Card Sănătate
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="ex: 1750512400123 sau RO-CNAS-8842-1904"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    PIN Card (4 cifre)
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {authError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isReadingCard}
                  className="w-full rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-700 disabled:bg-slate-400 transition-all"
                >
                  {isReadingCard
                    ? "🔄 Citire cip card CNAS..."
                    : "🔓 Autentifică și deschide dosarul"}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Simulare rapidă cititor card (Demo Hackathon)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DEMO_PATIENTS.map((p) => (
                    <button
                      key={p.cnp}
                      type="button"
                      onClick={() => handleQuickDemo(p)}
                      className="text-left rounded-xl border border-teal-200 bg-teal-50/50 p-3 hover:bg-teal-50 hover:border-teal-300 transition-all"
                    >
                      <div className="font-bold text-sm text-teal-950">
                        🪪 {p.nume}
                      </div>
                      <div className="text-xs text-teal-800 font-mono mt-0.5">
                        CNP: {p.cnp}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1">
                        {p.boliCronice.map((b) => b.cod).join(", ")} ·{" "}
                        {p.istoricConsultatii.length} vizite
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Sumar Pacient */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center text-2xl font-bold shrink-0">
                    {activePatient.nume
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold text-slate-900">
                        {activePatient.nume}
                      </h2>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {activePatient.varsta} ani · {activePatient.sex}
                      </span>
                      <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        🩸 {activePatient.grupaSanguina}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      CNP: {activePatient.cnp} · Card: {activePatient.cardNumber} · Tel: {activePatient.telefon}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadPatientDossierHtml(activePatient, combinedRecords)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-all"
                  >
                    📥 Descarcă Dosar Complet (.html)
                  </button>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-700 transition-all"
                  >
                    🎙️ Consultație Nouă
                  </Link>
                </div>
              </div>

              {/* Alergii, Boli Cronice, Medicație */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
                <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-red-800 mb-2">
                    ⚠️ Alergii cunoscute
                  </h3>
                  <ul className="space-y-1 text-sm text-red-900 font-medium">
                    {activePatient.alergii.map((a, i) => (
                      <li key={i}>• {a}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2">
                    🩺 Boli cronice (ICD-10)
                  </h3>
                  <ul className="space-y-1 text-sm text-slate-800">
                    {activePatient.boliCronice.map((b) => (
                      <li key={b.cod}>
                        <span className="font-mono font-bold text-amber-900">
                          {b.cod}
                        </span>{" "}
                        — {b.denumire}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">
                    💊 Medicație cronică activă
                  </h3>
                  <ul className="space-y-1 text-sm text-slate-800">
                    {activePatient.medicatieCurenta.map((m, i) => (
                      <li key={i}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Istoric Consultații */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  📋 Istoric consultații ({combinedRecords.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Include consultațiile anterioare și cele validate în sesiunea curentă
                </span>
              </div>

              <div className="space-y-3">
                {combinedRecords.map((rec) => {
                  const isExpanded = expandedId === rec.id;
                  const s = rec.structured;
                  return (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-2 py-0.5">
                              {new Date(rec.data).toLocaleString("ro-RO", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </span>
                            {s.coduri_icd10.map((c) => (
                              <span
                                key={c.cod}
                                className="text-xs font-mono font-bold text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-0.5"
                              >
                                {c.cod}
                              </span>
                            ))}
                          </div>
                          <p className="text-sm font-semibold text-slate-900 mt-1.5">
                            {s.diagnostic_prezumtiv || "Consultație medicală"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : rec.id)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            {isExpanded ? "▲ Ascunde" : "▼ Detalii"}
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadRecordHtml(rec)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            ⬇️ HTML
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadRecordTxt(rec)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            📄 TXT
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!printRecord(rec))
                                alert(
                                  "Browserul a blocat fereastra nouă. Permiteți ferestrele pop-up.",
                                );
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            🖨️ PDF
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
                          <div>
                            <span className="font-bold text-slate-900 block mb-1">
                              Anamneză:
                            </span>
                            <p className="whitespace-pre-wrap">{s.anamneza}</p>
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block mb-1">
                              Examen obiectiv:
                            </span>
                            <p className="whitespace-pre-wrap">
                              {s.examen_obiectiv}
                            </p>
                          </div>
                          <div className="md:col-span-2">
                            <span className="font-bold text-slate-900 block mb-1">
                              Plan terapeutic:
                            </span>
                            <p className="whitespace-pre-wrap">
                              {s.plan_terapeutic}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
