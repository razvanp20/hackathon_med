import { ConsultationRecord } from "@/types";

export interface PatientProfile {
  cnp: string;
  cardNumber: string;
  nume: string;
  varsta: number;
  sex: "M" | "F";
  grupaSanguina: string;
  alergii: string[];
  boliCronice: { cod: string; denumire: string }[];
  medicatieCurenta: string[];
  telefon: string;
  istoricConsultatii: ConsultationRecord[];
}

export const DEMO_PATIENTS: PatientProfile[] = [
  {
    cnp: "1750512400123",
    cardNumber: "RO-CNAS-8842-1904",
    nume: "Popescu Ion",
    varsta: 51,
    sex: "M",
    grupaSanguina: "A II, Rh+",
    alergii: ["Penicilină (erupție cutanată)"],
    boliCronice: [
      { cod: "I10", denumire: "Hipertensiune arterială esențială" },
      { cod: "E78.0", denumire: "Hipercolesterolemie pură" },
    ],
    medicatieCurenta: [
      "Amlodipină 5 mg — 1 cp/zi dimineața",
      "Atorvastatină 20 mg — 1 cp/zi seara",
    ],
    telefon: "0722 418 903",
    istoricConsultatii: [
      {
        id: "hist-popescu-1",
        data: "2026-09-14T10:20:00.000Z",
        transcript: "Control periodic HTA și dislipidemie. Pacient fără acuze acute.",
        validated: true,
        audioDeleted: true,
        structured: {
          anamneza:
            "Pacient în evidență cu HTA esențială și hipercolesterolemie, se prezintă pentru control periodic și rețetă compensată. Aderent la tratament, fără cefalee sau vertij.",
          examen_obiectiv:
            "TA = 130/80 mmHg, AV = 72 bpm regulat, SpO2 = 98%. Cord ritmic, fără sufluri. Pulmonar: murmur vezicular prezent bilateral.",
          diagnostic_prezumtiv:
            "Hipertensiune arterială esențială controlată terapeutic. Dislipidemie.",
          plan_terapeutic:
            "Continuă Amlodipină 5 mg 1/zi și Atorvastatină 20 mg 1/zi. Regim hiposodat. Eliberat rețetă compensată pe 90 zile.",
          entitati_clinice: [
            { termen: "Amlodipină 5 mg", categorie: "medicament" },
            { termen: "Atorvastatină 20 mg", categorie: "medicament" },
            { termen: "Hipertensiune arterială", categorie: "afectiune" },
          ],
          coduri_icd10: [
            { cod: "I10", descriere: "Hipertensiune esențială (primară)", incredere: 1, sursa: "medic" },
            { cod: "E78.0", descriere: "Hipercolesterolemie pură", incredere: 1, sursa: "medic" },
          ],
          coduri_snomed: [
            { cod: "38341003", termen: "Hypertensive disorder" },
          ],
          pasaje_incerte: [],
        },
      },
      {
        id: "hist-popescu-2",
        data: "2026-04-03T14:45:00.000Z",
        transcript: "Episod de rinofaringită acută cu tuse seacă și subfebrilitate.",
        validated: true,
        audioDeleted: true,
        structured: {
          anamneza:
            "Debut de 2 zile cu obstrucție nazală, odinofagie ușoară și tuse seacă iritativă. Subfebrilitate 37.6°C.",
          examen_obiectiv:
            "Faringe hiperemic fără depozite pultacee. Ganglioni submandibulari nepalpabili. Pulmonar: fără raluri.",
          diagnostic_prezumtiv: "Rinofaringită acută virală",
          plan_terapeutic:
            "Paracetamol 500 mg la nevoie, spray nazal decongestionant max 5 zile, hidratare. Repaus la domiciliu 3 zile.",
          entitati_clinice: [
            { termen: "Tuse seacă", categorie: "simptom" },
            { termen: "Paracetamol 500 mg", categorie: "medicament" },
          ],
          coduri_icd10: [
            { cod: "J00", descriere: "Rinofaringită acută (guturai comun)", incredere: 1, sursa: "medic" },
          ],
          coduri_snomed: [],
          pasaje_incerte: [],
        },
      },
    ],
  },
  {
    cnp: "2821104400567",
    cardNumber: "RO-CNAS-5519-3021",
    nume: "Ionescu Maria",
    varsta: 44,
    sex: "F",
    grupaSanguina: "0 I, Rh+",
    alergii: ["Fără alergii cunoscute"],
    boliCronice: [
      { cod: "E11.9", denumire: "Diabet zaharat tip 2 fără complicații" },
      { cod: "E03.9", denumire: "Hipotiroidism, nespecificat" },
    ],
    medicatieCurenta: [
      "Metformin 1000 mg — 1 cp/zi la cină",
      "Levotiroxină 50 mcg — 1 cp/zi dimineața pe nemâncate",
    ],
    telefon: "0745 812 330",
    istoricConsultatii: [
      {
        id: "hist-ionescu-1",
        data: "2026-10-21T09:15:00.000Z",
        transcript: "Evaluare HbA1c și TSH, ajustare tratament.",
        validated: true,
        audioDeleted: true,
        structured: {
          anamneza:
            "Pacientă cu DZ tip 2 și hipotiroidism, aduce rezultatele analizelor: HbA1c = 6.7%, TSH = 2.4 mUI/L. Fără hipoglicemii.",
          examen_obiectiv:
            "TA = 120/75 mmHg, IMC = 26.4 kg/m². Tegumente normal colorate, fără edeme.",
          diagnostic_prezumtiv:
            "Diabet zaharat tip 2 compensat. Hipotiroidism în tratament substitutiv.",
          plan_terapeutic:
            "Menține Metformin 1000 mg și Levotiroxină 50 mcg. Repetă HbA1c peste 6 luni.",
          entitati_clinice: [
            { termen: "HbA1c", categorie: "analiza" },
            { termen: "TSH", categorie: "analiza" },
            { termen: "Metformin 1000 mg", categorie: "medicament" },
          ],
          coduri_icd10: [
            { cod: "E11.9", descriere: "Diabet zaharat tip 2 fără complicații", incredere: 1, sursa: "medic" },
            { cod: "E03.9", descriere: "Hipotiroidism, nespecificat", incredere: 1, sursa: "medic" },
          ],
          coduri_snomed: [],
          pasaje_incerte: [],
        },
      },
    ],
  },
];

export function findPatientByIdentifier(query: string): PatientProfile | undefined {
  const clean = query.trim().toLowerCase();
  if (!clean) return undefined;
  return DEMO_PATIENTS.find(
    (p) =>
      p.cnp.toLowerCase() === clean ||
      p.cardNumber.toLowerCase() === clean ||
      p.nume.toLowerCase().includes(clean),
  );
}
