# Modificări – Scrib Clinic RO (Provocarea 21)

Lista modificărilor făcute peste versiunea inițială a proiectului `hackathon_medicina_2026-main`.

## Cum se pornește

```
npm install
npm run dev
```

Apoi se deschide http://localhost:3000.

Pe Windows, dacă PowerShell spune că „running scripts is disabled”, se folosește `npm.cmd install` și `npm.cmd run dev`.

Pentru funcționarea completă, în folderul proiectului se creează fișierul `.env.local` cu:

```
GROQ_API_KEY=...
GEMINI_API_KEY=...
```

Fără chei aplicația pornește în **mod demo**: butonul „📄 Încarcă consultație demo” afișează o fișă simulată.

---

## Corecturi de bug-uri

### 1. Înregistrarea audio se șterge cu adevărat după validare
**Înainte:** apărea mesajul „ștearsă definitiv”, dar playerul rămânea pe pagină și înregistrarea putea fi reascultată.
**Acum:** după validare, înregistrarea e eliminată din pagină și din memoria browserului. Dacă înregistrarea e încă în curs, se oprește și microfonul. Fișa salvată are `audioDeleted: true`.
*Fișiere:* `src/components/AudioRecorder.tsx`, `src/app/page.tsx`

### 2. Eroare de hidratare la încărcarea paginii
**Înainte:** când exista o fișă salvată, Next.js afișa o eroare roșie („1 Issue”), din cauza citirii din `localStorage` în timpul randării.
**Acum:** fișele sunt citite printr-un store dedicat (`useSyncExternalStore`), iar eroarea nu mai apare.
*Fișiere:* `src/lib/recordsStore.ts` (nou), `src/app/page.tsx`

## Funcționalități noi

### 3. Validare obligatorie a pasajelor incerte
Fiecare pasaj marcat ⚠️ are o bifă „Am verificat”. Butonul de validare rămâne blocat până sunt bifate toate pasajele, iar după salvare fișa nu mai poate fi salvată a doua oară.
*Fișier:* `src/components/ValidationForm.tsx`

### 4. Verificarea codurilor ICD-10
- Listă locală cu ~120 de coduri ICD-10 (OMS) frecvente în medicina de familie, cu denumiri în română.
- Fiecare cod propus de AI primește o etichetă: **✓ în nomenclator**, **? neverificat** (nu e în listă, medicul trebuie să-l verifice) sau **✕ format invalid** (probabil inventat de AI).
- Câmp de căutare (după cod sau denumire, fără să conteze diacriticele), din care medicul poate adăuga coduri manual. Codurile adăugate astfel sunt marcate „adăugat de medic”.
- *Notă:* lista nu e nomenclatorul complet, deci un cod „neverificat” poate fi totuși valid.
*Fișiere:* `src/data/icd10.ts` (nou), `src/components/ValidationForm.tsx`, `src/types/index.ts`

### 5. Raportul corecturilor făcute de medic față de AI
- Lângă fiecare secțiune modificată de medic apare eticheta „✎ corectat de medic”.
- După validare se afișează ce a schimbat medicul: secțiunile modificate, codurile ICD-10 eliminate sau adăugate, codurile SNOMED și entitățile eliminate.
- Lista „Consultații validate” arată rezumatul la fiecare fișă și procentul de fișe acceptate fără modificări.
*Fișiere:* `src/lib/corrections.ts` (nou), `src/components/ValidationForm.tsx`, `src/app/page.tsx`, `src/types/index.ts`

### 6. Tipărirea fișei / exportul PDF
Butonul „🖨️ Tipărește fișa / salvează ca PDF” deschide fișa validată într-un format curat, cu secțiunile, codurile, mențiunea despre ștergerea înregistrării audio și loc pentru semnătura și parafa medicului. Fiecare consultație din listă are și propriul buton „🖨️ Tipărește”.
*Fișier:* `src/lib/printRecord.ts` (nou)

### 7. Recunoaștere vocală adaptată terminologiei medicale
Whisper primește acum un fragment cu termeni medicali românești ca context (`prompt`) și rulează cu `temperature: 0`. Prompt-ul medical din versiunea inițială nu era trimis deloc.
*Fișier:* `src/app/api/transcribe/route.ts`

### 8. Demo în română corectă
- Consultația demo e rescrisă ca dialog realist medic–pacient, cu examen obiectiv.
- Fișa demo e corectată: diacritice, termeni medicali, coduri SNOMED corecte și 3 pasaje incerte relevante clinic.
- Instrucțiunile trimise la Gemini sunt corectate (de exemplu „queja”).
*Fișiere:* `src/components/DemoLoader.tsx`, `src/app/api/structure/route.ts`

---

## Ce nu a fost testat
- Transcrierea și structurarea reală, cu cheile Groq/Gemini. Testele s-au făcut în modul demo.
- Dialogul de tipărire al browserului. Conținutul fișei de tipărit a fost verificat.
