import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const MOCK_STRUCTURED = {
  anamneza: "Pacient de sex masculin, 54 de ani. Motivul prezentării: tuse productivă de aproximativ trei săptămâni, predominant matinală, cu expectorație albă. Neagă febra, frisoanele și scăderea ponderală. Acuză dispnee de efort (la urcatul scărilor). Fost fumător: aproximativ 30 de pachete-an, a renunțat de doi ani. Antecedente: hipertensiune arterială în tratament cu amlodipină 5 mg/zi; dislipidemie în tratament cu un medicament nespecificat.",
  examen_obiectiv: "TA 135/85 mmHg, SpO2 96%, temperatură 36,8 °C. Auscultație pulmonară: murmur vezicular prezent bilateral, raluri ronflante la baza dreaptă.",
  diagnostic_prezumtiv: "Tuse cronică productivă la fost fumător, cu dispnee de efort; suspiciune de BPOC, de confirmat spirometric. Hipertensiune arterială controlată. Dislipidemie.",
  plan_terapeutic: "Radiografie pulmonară. Trimitere la pneumolog pentru spirometrie. Dextrometorfan sirop 10 mg de 3 ori pe zi, 5 zile. Pacientul va aduce denumirea tratamentului hipolipemiant. Control peste două săptămâni cu rezultatele sau mai devreme în caz de febră ori agravarea dispneei.",
  entitati_clinice: [
    { termen: "tuse productivă", categorie: "simptom" },
    { termen: "expectorație", categorie: "simptom" },
    { termen: "dispnee de efort", categorie: "simptom" },
    { termen: "hipertensiune arterială", categorie: "afectiune" },
    { termen: "dislipidemie", categorie: "afectiune" },
    { termen: "BPOC (suspiciune)", categorie: "afectiune" },
    { termen: "amlodipină 5 mg", categorie: "medicament" },
    { termen: "dextrometorfan 10 mg", categorie: "medicament" },
    { termen: "radiografie pulmonară", categorie: "analiza" },
    { termen: "spirometrie", categorie: "analiza" },
  ],
  coduri_icd10: [
    { cod: "R05", descriere: "Tuse", incredere: 0.95 },
    { cod: "I10", descriere: "Hipertensiune arterială esențială (primară)", incredere: 0.85 },
    { cod: "E78.5", descriere: "Hiperlipidemie, nespecificată", incredere: 0.7 },
  ],
  coduri_snomed: [
    { cod: "49727002", termen: "Tuse" },
    { cod: "59621000", termen: "Hipertensiune arterială esențială" },
    { cod: "370992007", termen: "Dislipidemie" },
  ],
  pasaje_incerte: [
    { text: "Și mai iau ceva pentru colesterol, dar nu mai știu exact cum se numește.", motiv: "Medicament hipolipemiant nespecificat – denumirea și doza lipsesc din fișă", sectiune: "anamneza" },
    { text: "suspiciune de BPOC, de confirmat spirometric", motiv: "Diagnostic neconfirmat – susținut doar de anamneză și auscultație", sectiune: "diagnostic_prezumtiv" },
    { text: "Dextrometorfan sirop 10 mg de 3 ori pe zi, 5 zile", motiv: "Antitusiv central într-o tuse productivă – indicația trebuie confirmată de medic", sectiune: "plan_terapeutic" },
  ],
};

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey && geminiApiKey !== "your_gemini_api_key_here"
  ? new GoogleGenerativeAI(geminiApiKey)
  : null;

const STRUCTURE_PROMPT_RO = `Ești un asistent AI pentru medicii de familie. Primești o transcriere de consultatie medicală în limba română. Trebuie să returnezi STRICT un JSON valid (fără texte suplimentare, fără markdown, fără explicații) cu următoarele câmpuri:

{
  "anamneza": "string - motivul prezentării, istoricul bolii actuale, antecedentele și tratamentul curent",
  "examen_obiectiv": "string - datele de examen fizic, semnele obiective",
  "diagnostic_prezumtiv": "string - diagnosticul susținut",
  "plan_terapeutic": "string - tratamentul recomandat, medicamente, doze, durata, recomandări",
  "entitati_clinice": [
    { "termen": "string", "categorie": "simptom | medicament | analiza | afectiune" }
  ],
  "coduri_icd10": [
    { "cod": "string", "descriere": "string", "incredere": 0.0 - 1.0 }
  ],
  "coduri_snomed": [
    { "cod": "string", "termen": "string" }
  ],
  "pasaje_incerte": [
    { "text": "string", "motiv": "string", "sectiune": "anamneza | examen_obiectiv | diagnostic_prezumtiv | plan_terapeutic" }
  ]
}

Reguli:
- Dacă o secțiune nu este menționată, lasă string-ul gol ("")
- Scrie în limba română corectă, cu diacritice, în stil medical concis; nu inventa date care nu apar în transcriere
- Pentru entitățile clinice, extrage termeni specifici (simptome, medicamente, analize, afecțiuni)
- Pentru ICD-10, sugerează coduri relevante cu un scor de incredere (0-1)
- Pentru SNOMED CT, sugerează coduri și termeni corespunzători
- Identifică pasaje_incerte: fragmente ambigue, doze lipsă, durate neclare, contraindicații neprecizate
- Returnează DOAR JSON-ul, nimic altceva

Transcrierea:
{{{transcript}}}`;

export async function POST(req: Request) {
  try {
    const { transcript } = await req.json();

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json({ error: "Transcriptul lipsește" }, { status: 400 });
    }

    // Mod mock pentru testare fără cheie API reală
    if (!genAI) {
      console.log("[structure] Mod mock activ – cheia GEMINI_API_KEY nu este configurată.");
      return NextResponse.json({ structured: MOCK_STRUCTURED, mock: true });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt = STRUCTURE_PROMPT_RO.replace("{{{transcript}}}", transcript);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Curăță eventualele blocuri markdown ```json ... ```
    const cleaned = responseText
      .replace(/```json\s*/g, "")
      .replace(/```\s*$/g, "")
      .trim();

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(cleaned) as Record<string, unknown>;
    } catch {
      // Fallback: încercă să extrage JSON-ul dintre primele și ultimele acolade
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end !== -1 && end > start) {
        parsed = JSON.parse(cleaned.substring(start, end + 1)) as Record<string, unknown>;
      } else {
        throw new Error("Nu s-a putut parsa răspunsul ca JSON");
      }
    }

    // Validează câmpurile obligatorii
    const structured = {
      anamneza: parsed.anamneza || "",
      examen_obiectiv: parsed.examen_obiectiv || "",
      diagnostic_prezumtiv: parsed.diagnostic_prezumtiv || "",
      plan_terapeutic: parsed.plan_terapeutic || "",
      entitati_clinice: Array.isArray(parsed.entitati_clinice) ? parsed.entitati_clinice : [],
      coduri_icd10: Array.isArray(parsed.coduri_icd10) ? parsed.coduri_icd10 : [],
      coduri_snomed: Array.isArray(parsed.coduri_snomed) ? parsed.coduri_snomed : [],
      pasaje_incerte: Array.isArray(parsed.pasaje_incerte) ? parsed.pasaje_incerte : [],
    };
    
    console.log("[structure] Rezultat:", JSON.stringify(structured, null, 2).slice(0, 2000));
    return NextResponse.json({ structured });
  } catch (error: unknown) {
    console.error("Eroare la structurare:", error);
    const err = error as { message?: string; status?: number };
    return NextResponse.json(
      { error: err?.message || "Eroare internă la structurare" },
      { status: err?.status || 500 }
    );
  }
}