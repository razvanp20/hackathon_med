// Listă locală de coduri ICD-10 (clasificarea OMS) frecvente în medicina de familie,
// cu denumiri în română. NU este nomenclatorul complet: un cod absent de aici poate fi
// totuși valid, dar trebuie verificat de medic în nomenclatorul oficial.

export interface Icd10Entry {
  cod: string;
  descriere: string;
}

export const ICD10_FAMILY_MEDICINE: Icd10Entry[] = [
  // Boli infecțioase
  { cod: "A09", descriere: "Gastroenterită și colită de origine infecțioasă sau nespecificată" },
  { cod: "B00.1", descriere: "Dermatită veziculară herpetică (herpes simplex)" },
  { cod: "B01.9", descriere: "Varicelă fără complicații" },
  { cod: "B02.9", descriere: "Zona zoster fără complicații" },
  { cod: "B34.9", descriere: "Infecție virală, nespecificată" },
  { cod: "B37.3", descriere: "Candidoză vulvovaginală" },
  { cod: "U07.1", descriere: "COVID-19, virus identificat" },

  // Sânge, endocrin, metabolic
  { cod: "D50.9", descriere: "Anemie feriprivă, nespecificată" },
  { cod: "D64.9", descriere: "Anemie, nespecificată" },
  { cod: "E03.9", descriere: "Hipotiroidism, nespecificat" },
  { cod: "E05.9", descriere: "Tireotoxicoză, nespecificată" },
  { cod: "E10.9", descriere: "Diabet zaharat tip 1, fără complicații" },
  { cod: "E11.9", descriere: "Diabet zaharat tip 2, fără complicații" },
  { cod: "E55.9", descriere: "Deficit de vitamina D, nespecificat" },
  { cod: "E66.9", descriere: "Obezitate, nespecificată" },
  { cod: "E78.0", descriere: "Hipercolesterolemie pură" },
  { cod: "E78.1", descriere: "Hipergliceridemie pură" },
  { cod: "E78.2", descriere: "Hiperlipidemie mixtă" },
  { cod: "E78.5", descriere: "Hiperlipidemie, nespecificată" },

  // Tulburări mintale și comportamentale
  { cod: "F03", descriere: "Demență, nespecificată" },
  { cod: "F10.2", descriere: "Dependență de alcool" },
  { cod: "F17.2", descriere: "Dependență de tutun" },
  { cod: "F32.9", descriere: "Episod depresiv, nespecificat" },
  { cod: "F41.1", descriere: "Tulburare de anxietate generalizată" },
  { cod: "F41.9", descriere: "Tulburare anxioasă, nespecificată" },

  // Sistem nervos
  { cod: "G20", descriere: "Boala Parkinson" },
  { cod: "G40.9", descriere: "Epilepsie, nespecificată" },
  { cod: "G43.9", descriere: "Migrenă, nespecificată" },
  { cod: "G44.2", descriere: "Cefalee de tip tensional" },
  { cod: "G47.0", descriere: "Tulburări ale inițierii și menținerii somnului (insomnii)" },

  // Ochi și ureche
  { cod: "H10.9", descriere: "Conjunctivită, nespecificată" },
  { cod: "H25.9", descriere: "Cataractă senilă, nespecificată" },
  { cod: "H40.9", descriere: "Glaucom, nespecificat" },
  { cod: "H61.2", descriere: "Dop de cerumen" },
  { cod: "H66.9", descriere: "Otită medie, nespecificată" },
  { cod: "H81.1", descriere: "Vertij paroxistic benign" },

  // Aparat circulator
  { cod: "I10", descriere: "Hipertensiune arterială esențială (primară)" },
  { cod: "I11.9", descriere: "Cardiopatie hipertensivă fără insuficiență cardiacă" },
  { cod: "I20.9", descriere: "Angină pectorală, nespecificată" },
  { cod: "I25.9", descriere: "Cardiopatie ischemică cronică, nespecificată" },
  { cod: "I48.9", descriere: "Fibrilație și flutter atrial, nespecificate" },
  { cod: "I50.9", descriere: "Insuficiență cardiacă, nespecificată" },
  { cod: "I63.9", descriere: "Infarct cerebral, nespecificat" },
  { cod: "I83.9", descriere: "Varice ale membrelor inferioare fără ulcer sau inflamație" },
  { cod: "I95.9", descriere: "Hipotensiune arterială, nespecificată" },

  // Aparat respirator
  { cod: "J00", descriere: "Rinofaringită acută (răceală comună)" },
  { cod: "J01.9", descriere: "Sinuzită acută, nespecificată" },
  { cod: "J02.9", descriere: "Faringită acută, nespecificată" },
  { cod: "J03.9", descriere: "Amigdalită acută, nespecificată" },
  { cod: "J04.0", descriere: "Laringită acută" },
  { cod: "J06.9", descriere: "Infecție acută a căilor respiratorii superioare, nespecificată" },
  { cod: "J11.1", descriere: "Gripă cu alte manifestări respiratorii, virus neidentificat" },
  { cod: "J18.9", descriere: "Pneumonie, nespecificată" },
  { cod: "J20.9", descriere: "Bronșită acută, nespecificată" },
  { cod: "J30.4", descriere: "Rinită alergică, nespecificată" },
  { cod: "J40", descriere: "Bronșită, nespecificată ca acută sau cronică" },
  { cod: "J42", descriere: "Bronșită cronică, nespecificată" },
  { cod: "J44.9", descriere: "Bronhopneumopatie obstructivă cronică (BPOC), nespecificată" },
  { cod: "J45.9", descriere: "Astm bronșic, nespecificat" },

  // Aparat digestiv
  { cod: "K21.9", descriere: "Boală de reflux gastroesofagian fără esofagită" },
  { cod: "K29.7", descriere: "Gastrită, nespecificată" },
  { cod: "K30", descriere: "Dispepsie" },
  { cod: "K52.9", descriere: "Gastroenterită și colită neinfecțioasă, nespecificată" },
  { cod: "K58.9", descriere: "Sindromul intestinului iritabil fără diaree" },
  { cod: "K59.0", descriere: "Constipație" },
  { cod: "K64.9", descriere: "Hemoroizi, nespecificați" },
  { cod: "K76.0", descriere: "Steatoză hepatică (ficat gras)" },
  { cod: "K80.2", descriere: "Litiază biliară fără colecistită" },

  // Piele
  { cod: "L01.0", descriere: "Impetigo" },
  { cod: "L20.9", descriere: "Dermatită atopică, nespecificată" },
  { cod: "L30.9", descriere: "Dermatită, nespecificată" },
  { cod: "L50.9", descriere: "Urticarie, nespecificată" },
  { cod: "L70.0", descriere: "Acnee vulgară" },

  // Sistem osteo-articular
  { cod: "M10.9", descriere: "Gută, nespecificată" },
  { cod: "M16.9", descriere: "Coxartroză, nespecificată" },
  { cod: "M17.9", descriere: "Gonartroză, nespecificată" },
  { cod: "M19.9", descriere: "Artroză, nespecificată" },
  { cod: "M25.5", descriere: "Durere articulară" },
  { cod: "M54.2", descriere: "Cervicalgie" },
  { cod: "M54.4", descriere: "Lombalgie cu sciatică" },
  { cod: "M54.5", descriere: "Lombalgie joasă" },
  { cod: "M75.1", descriere: "Sindromul coafei rotatorilor" },
  { cod: "M79.1", descriere: "Mialgie" },
  { cod: "M81.9", descriere: "Osteoporoză, nespecificată" },

  // Aparat genito-urinar
  { cod: "N18.9", descriere: "Boală cronică de rinichi, nespecificată" },
  { cod: "N30.0", descriere: "Cistită acută" },
  { cod: "N39.0", descriere: "Infecție a tractului urinar, localizare nespecificată" },
  { cod: "N40", descriere: "Hiperplazia prostatei" },
  { cod: "N94.6", descriere: "Dismenoree, nespecificată" },
  { cod: "N95.1", descriere: "Stări menopauzale și climacterice feminine" },

  // Simptome și semne
  { cod: "R00.2", descriere: "Palpitații" },
  { cod: "R03.0", descriere: "Valoare crescută a tensiunii arteriale, fără diagnostic de hipertensiune" },
  { cod: "R05", descriere: "Tuse" },
  { cod: "R06.0", descriere: "Dispnee" },
  { cod: "R07.4", descriere: "Durere toracică, nespecificată" },
  { cod: "R10.4", descriere: "Alte dureri abdominale și cele nespecificate" },
  { cod: "R11", descriere: "Greață și vărsături" },
  { cod: "R31", descriere: "Hematurie, nespecificată" },
  { cod: "R35", descriere: "Poliurie" },
  { cod: "R42", descriere: "Amețeală și vertij" },
  { cod: "R50.9", descriere: "Febră, nespecificată" },
  { cod: "R51", descriere: "Cefalee" },
  { cod: "R53", descriere: "Stare de rău și oboseală" },
  { cod: "R60.0", descriere: "Edem localizat" },
  { cod: "R63.4", descriere: "Scădere ponderală anormală" },
  { cod: "R73.9", descriere: "Hiperglicemie, nespecificată" },

  // Leziuni traumatice și alergii
  { cod: "S06.0", descriere: "Comoție cerebrală" },
  { cod: "S93.4", descriere: "Entorsă a gleznei" },
  { cod: "T78.4", descriere: "Alergie, nespecificată" },

  // Factori care influențează starea de sănătate (prevenție, screening)
  { cod: "Z00.0", descriere: "Examen medical general" },
  { cod: "Z12.4", descriere: "Screening pentru cancer de col uterin" },
  { cod: "Z13.1", descriere: "Screening pentru diabet zaharat" },
  { cod: "Z13.6", descriere: "Screening pentru afecțiuni cardiovasculare" },
  { cod: "Z25.1", descriere: "Necesitatea vaccinării antigripale" },
  { cod: "Z30.0", descriere: "Consiliere generală privind contracepția" },
  { cod: "Z34.9", descriere: "Supravegherea sarcinii normale, nespecificată" },
  { cod: "Z71.6", descriere: "Consiliere pentru renunțarea la fumat" },
  { cod: "Z72.0", descriere: "Consum de tutun" },
  { cod: "Z76.0", descriere: "Eliberare repetată de prescripție" },
];

const BY_CODE = new Map(ICD10_FAMILY_MEDICINE.map((e) => [e.cod, e]));

// Formatul unui cod ICD-10 OMS: literă + 2 cifre, opțional punct + 1-2 cifre (ex. I10, E11.9)
const ICD10_FORMAT = /^[A-Z]\d{2}(\.\d{1,2})?$/;

export function normalizeIcd10(cod: string): string {
  return cod.trim().toUpperCase().replace(/\s+/g, "");
}

export type Icd10Status = "verificat" | "neverificat" | "format_invalid";

export function checkIcd10(cod: string): {
  status: Icd10Status;
  entry?: Icd10Entry;
} {
  const normalized = normalizeIcd10(cod);
  if (!ICD10_FORMAT.test(normalized)) return { status: "format_invalid" };
  const entry = BY_CODE.get(normalized);
  return entry ? { status: "verificat", entry } : { status: "neverificat" };
}

function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Caută după cod sau după denumire (fără să conteze diacriticele). */
export function searchIcd10(query: string, limit = 8): Icd10Entry[] {
  const q = fold(query.trim());
  if (!q) return [];
  const byCode = ICD10_FAMILY_MEDICINE.filter((e) =>
    fold(e.cod).startsWith(q),
  );
  const byText = ICD10_FAMILY_MEDICINE.filter(
    (e) => !byCode.includes(e) && fold(e.descriere).includes(q),
  );
  return [...byCode, ...byText].slice(0, limit);
}
