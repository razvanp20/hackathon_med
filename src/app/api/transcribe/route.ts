import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { toFile } from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Whisper nu urmează instrucțiuni: parametrul `prompt` e tratat ca „text spus anterior”.
// De aceea îi dăm un fragment de consultație cu diacritice și termeni medicali românești,
// ca să recunoască mai corect denumirile de boli, medicamente, analize și doze.
// Limită Whisper: ~224 de tokeni, deci textul trebuie să rămână scurt.
const MEDICAL_GLOSSARY_RO = `Consultație la medicul de familie. Hipertensiune arterială, diabet zaharat, dislipidemie, BPOC. Tuse productivă, expectorație, dispnee, febră. TA 140/90 mmHg, glicemie, creatinină. Raluri, murmur vezicular. Amlodipină, metformin, atorvastatină, perindopril, amoxicilină, paracetamol, dextrometorfan, câte un comprimat de două ori pe zi.`;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json({ error: "Fișierul audio lipsește" }, { status: 400 });
    }

    const buffer = await audioFile.arrayBuffer();
    const audioBuffer = Buffer.from(buffer);


const transcription = await groq.audio.transcriptions.create({
  file: await toFile(audioBuffer, "audio.webm"), // The second parameter is the filename with extension
  model: "whisper-large-v3",
  language: "ro",
  prompt: MEDICAL_GLOSSARY_RO,
  temperature: 0,
});

    return NextResponse.json({
      transcript: transcription.text,
      language: "ro",
    });
  } catch (error: any) {
    console.error("Eroare la transcriere:", error);
    return NextResponse.json(
      { error: error?.message || "Eroare internă la transcriere" },
      { status: 500 }
    );
  }
}