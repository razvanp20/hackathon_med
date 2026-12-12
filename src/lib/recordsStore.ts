import { useSyncExternalStore } from "react";
import { ConsultationRecord } from "@/types";

// Fișele validate stau în localStorage. Le citim prin useSyncExternalStore ca serverul
// (care nu are localStorage) și prima randare din browser să afișeze același lucru,
// altfel Next.js raportează o eroare de hidratare.

const STORAGE_KEY = "scribclinic_records";
const EMPTY: ConsultationRecord[] = [];

let cache: ConsultationRecord[] | null = null;
const listeners = new Set<() => void>();

function read(): ConsultationRecord[] {
  if (cache === null) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      cache = raw ? (JSON.parse(raw) as ConsultationRecord[]) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addRecord(record: ConsultationRecord) {
  cache = [...read(), record];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}

export function useValidatedRecords(): ConsultationRecord[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
