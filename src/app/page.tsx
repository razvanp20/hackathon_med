"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { AudioRecorder } from "@/components/AudioRecorder";
import { TranscriptDisplay } from "@/components/TranscriptDisplay";
import { ValidationForm } from "@/components/ValidationForm";
import { DemoLoader } from "@/components/DemoLoader";
import { StructuredConsultation, ConsultationRecord } from "@/types";
import { hasCorrections, summarizeCorrections } from "@/lib/corrections";
import {
  printRecord,
  downloadRecordHtml,
  downloadRecordTxt,
} from "@/lib/printRecord";
import { addRecord, useValidatedRecords } from "@/lib/recordsStore";

export default function Home() {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [structured, setStructured] = useState<StructuredConsultation | null>(
    null,
  );
  const validatedRecords = useValidatedRecords();
  const [audioDeleted, setAudioDeleted] = useState(false);
  // Schimbarea cheii demontează AudioRecorder, care își eliberează audio-ul din memorie
  const [recorderKey, setRecorderKey] = useState(0);
  const [isMockMode, setIsMockMode] = useState(false);
  const [isStructuring, setIsStructuring] = useState(false);
  const [structureError, setStructureError] = useState<string | null>(null);

  const handleAudioReady = useCallback((blob: Blob | null) => {
    setAudioBlob(blob);
    setAudioDeleted(false);
  }, []);

  // Doar setăm textul — NU mai trimitem automat la /api/structure
  const handleTranscriptReady = useCallback((newTranscript: string) => {
    setTranscript(newTranscript);
    setStructured(null);
    setStructureError(null);
  }, []);

  // Apelat explicit de butonul „Structurează" (sau după editare)
  const handleStructure = useCallback(async () => {
    const trimmed = transcript.trim();
    if (!trimmed) return;

    setIsStructuring(true);
    setStructureError(null);
    try {
      const res = await fetch("/api/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: trimmed }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Eroare la structurare (${res.status})`);
      }
      const data = await res.json();
      setStructured(data.structured);
      setIsMockMode(!!data.mock);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : String(err);
      setStructureError(msg);
    } finally {
      setIsStructuring(false);
    }
  }, [transcript]);

  const handleLoadDemo = useCallback(async (demoTranscript: string) => {
    setTranscript(demoTranscript);
    setAudioBlob(null);
    setAudioDeleted(false);
    setStructured(null);
    setStructureError(null);
    setIsStructuring(true);
    try {
      const res = await fetch("/api/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: demoTranscript }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error || `Eroare la structurarea demo (${res.status})`,
        );
      }
      setStructured(data.structured);
      setIsMockMode(!!data.mock);
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : String(err);
      setStructureError(msg);
    } finally {
      setIsStructuring(false);
    }
  }, []);

  const handleSaveRecord = useCallback(
    (record: ConsultationRecord) => {
      addRecord({
        ...record,
        transcript,
        audioDeleted: true,
      });
    },
    [transcript],
  );

  const handleAudioDeleted = useCallback(() => {
    setAudioBlob(null);
    setAudioDeleted(true);
    setRecorderKey((k) => k + 1);
  }, []);

  const handleTranscriptChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setTranscript(e.target.value);
      // Dacă textul se modifică după structurare, rezultatul devine stale
      if (structured) {
        setStructured(null);
        setStructureError(null);
      }
    },
    [structured],
  );

  const handleClearTranscript = useCallback(() => {
    setTranscript("");
    setStructured(null);
    setStructureError(null);
  }, []);

  // Calculăm etapa curentă pentru bara de progres (1-4)
  const currentStep = structured
    ? 4
    : transcript.trim()
      ? 3
      : audioBlob
        ? 2
        : 1;

  const steps = [
    { num: 1, label: "Captare audio" },
    { num: 2, label: "Transcriere RO" },
    { num: 3, label: "Structurare AI" },
    { num: 4, label: "Validare & Export" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header clinic */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal-600 text-white flex items-center justify-center text-xl shadow-sm">
              🩺
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Syden Scrib
              </h1>
              <p className="text-slate-500 text-xs">
                Asistent AI pentru medicii de familie · Transcriere &amp;
                Structurare clinică
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href="/pacient"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white shadow-xs hover:bg-teal-700 transition-colors"
            >
              🪪 Dosar Pacient (Card Sănătate)
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-medium text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              GDPR: Stocare locală · Audio șters la validare
            </span>
          </div>
        </div>

        {/* Bara de progres în 4 etape */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-2.5 border-t border-slate-100 bg-slate-50/60">
          <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {steps.map((step) => {
              const isDone = currentStep > step.num;
              const isActive = currentStep === step.num;
              return (
                <li
                  key={step.num}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-teal-50 text-teal-900 border border-teal-200"
                      : isDone
                        ? "text-emerald-700 bg-emerald-50/50"
                        : "text-slate-400"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isActive
                        ? "bg-teal-600 text-white"
                        : isDone
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isDone ? "✓" : step.num}
                  </span>
                  <span className="truncate">{step.label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {isMockMode && (
          <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-sm font-medium flex items-center gap-2.5 shadow-xs">
            <span>⚠️</span>
            <span>
              Mod demo activ – date simulate (cheile API GROQ/GEMINI nu sunt
              configurate)
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-700 text-sm">
                  🎙️
                </span>
                Captare audio &amp; Transcriere
              </h2>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Etapele 1–2
              </span>
            </div>

            <DemoLoader onLoadDemo={handleLoadDemo} />

            <AudioRecorder
              key={recorderKey}
              onTranscriptReady={handleTranscriptReady}
              onAudioReady={handleAudioReady}
            />

            {audioDeleted && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
                ✅ Fișierul audio a fost eliminat din memorie.
              </div>
            )}

            {/* Transcriere editabilă */}
            <section className="mt-6 space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="transcript-editor"
                  className="text-sm font-semibold text-gray-700"
                >
                  Transcriere (editabilă)
                </label>
                <span className="text-xs text-gray-500">
                  {transcript.length} caractere
                </span>
              </div>
              <textarea
                id="transcript-editor"
                value={transcript}
                onChange={handleTranscriptChange}
                rows={10}
                placeholder="Textul transcris apare aici. Poți corecta greșelile înainte de structurare."
                className="w-full rounded-lg border border-gray-300 p-3 text-sm font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleClearTranscript}
                  disabled={!transcript}
                  className="text-xs text-red-500 hover:underline disabled:opacity-50 disabled:no-underline"
                >
                  Golește textul
                </button>
                <button
                  type="button"
                  onClick={handleStructure}
                  disabled={!transcript.trim() || isStructuring}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500"
                >
                  {isStructuring
                    ? "Structurez..."
                    : "🔍 Structurează consultația"}
                </button>
              </div>
              {structureError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {structureError}
                </div>
              )}
            </section>

            <TranscriptDisplay
              transcript={transcript}
              onCopy={() => {
                navigator.clipboard.writeText(transcript);
              }}
            />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-6">
            <ValidationForm
              structured={structured}
              onSave={handleSaveRecord}
              onAudioDeleted={handleAudioDeleted}
            />

            {validatedRecords.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Consultații validate
                </h3>
                {(() => {
                  const withStats = validatedRecords.filter((r) => r.corectii);
                  if (withStats.length === 0) return null;
                  const unchanged = withStats.filter(
                    (r) => !hasCorrections(r.corectii!),
                  ).length;
                  return (
                    <p className="mb-3 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-700">
                      📊 {unchanged} din {withStats.length} fișe acceptate fără
                      modificări (
                      {Math.round((unchanged / withStats.length) * 100)}%).
                      Restul au fost corectate de medic înainte de validare.
                    </p>
                  );
                })()}
                <ul className="space-y-2">
                  {validatedRecords.map((rec) => (
                    <li
                      key={rec.id}
                      className="flex items-center justify-between gap-3 text-xs text-gray-600"
                    >
                      <div className="min-w-0">
                        <div>{new Date(rec.data).toLocaleString("ro-RO")}</div>
                        {rec.corectii && (
                          <div className="truncate text-gray-500">
                            ✎ {summarizeCorrections(rec.corectii)}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Validat
                        </span>
                        <button
                          type="button"
                          onClick={() => downloadRecordHtml(rec)}
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          title="Descarcă fișa medicală (.html)"
                        >
                          ⬇️ HTML
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadRecordTxt(rec)}
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          title="Descarcă fișa ca text (.txt)"
                        >
                          📄 TXT
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!printRecord(rec))
                              alert(
                                "Browserul a blocat fereastra nouă. Permiteți ferestrele pop-up pentru această pagină.",
                              );
                          }}
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50"
                          title="Tipărește fișa sau salveaz-o ca PDF"
                        >
                          🖨️ PDF
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-8 pb-6 text-center text-xs text-slate-500">
        Scrib Clinic RO — Prototip hackathon. Datele sunt stocate local
        (localStorage). Nu trimiteți date personale pe rețele publice fără
        consimțământ.
      </footer>
    </div>
  );
}
