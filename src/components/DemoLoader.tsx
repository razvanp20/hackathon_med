"use client";

export interface DemoLoaderProps {
  onLoadDemo: (transcript: string) => void;
}

// Consultație simulată (pacient fictiv). Conține intenționat câteva formulări vagi,
// ca demo-ul să arate cum sunt semnalate pasajele incerte pentru verificare.
const DEMO_TRANSCRIPT_RO = `Medic: Bună ziua, domnule Popescu. Luați loc. Ce vă aduce astăzi la cabinet?

Pacient: Bună ziua, doamna doctor. Am o tuse care nu-mi trece de vreo trei săptămâni. Tușesc mai ales dimineața și scot flegmă albă.

Medic: Ați avut febră, frisoane sau ați slăbit în ultima vreme?

Pacient: Nu, febră n-am avut. Nici n-am slăbit. Doar că obosesc mai repede când urc scările.

Medic: Fumați?

Pacient: Am fumat un pachet pe zi timp de vreo treizeci de ani, dar m-am lăsat acum doi ani.

Medic: Ce tratament luați în prezent?

Pacient: Iau amlodipină 5 miligrame dimineața, pentru tensiune. Și mai iau ceva pentru colesterol, dar nu mai știu exact cum se numește.

Medic: Bine. Hai să vă ascult. Tensiunea este 135 pe 85, saturația 96%. La auscultație se aude murmur vezicular prezent bilateral, cu câteva raluri ronflante la baza dreaptă. Nu aveți febră acum, 36,8 grade.

Medic: Vă fac trimitere pentru o radiografie pulmonară și la pneumolog pentru spirometrie. Pentru tuse puteți lua un sirop de dextrometorfan, 10 miligrame de trei ori pe zi, cinci zile. Data viitoare aduceți-mi și cutia de la medicamentul pentru colesterol. Reveniți peste două săptămâni cu rezultatele sau mai devreme dacă apare febra sau vă sufocați.

Pacient: Mulțumesc, doamna doctor.`;

export function DemoLoader({ onLoadDemo }: DemoLoaderProps) {
  return (
    <button
      type="button"
      onClick={() => onLoadDemo(DEMO_TRANSCRIPT_RO)}
      className="w-full mb-4 flex items-center justify-between px-4 py-3 rounded-xl border border-dashed border-teal-300 bg-teal-50/60 text-teal-900 text-sm font-medium hover:bg-teal-50 hover:border-teal-400 transition-all group"
    >
      <span className="flex items-center gap-2">
        <span>📄</span>
        <span>Încarcă consultație demo (caz respirator)</span>
      </span>
      <span className="text-xs font-semibold text-teal-700 group-hover:translate-x-0.5 transition-transform">
        Testează →
      </span>
    </button>
  );
}