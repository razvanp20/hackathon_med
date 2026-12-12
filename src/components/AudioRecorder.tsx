"use client";

import { useState, useRef, useCallback, useEffect } from "react";

export interface AudioRecorderProps {
  onTranscriptReady: (transcript: string) => void;
  onAudioReady: (blob: Blob | null, fileName: string | null) => void;
}

export const ALLOWED_AUDIO_TYPES = [".mp3", ".wav", ".m4a", ".ogg", ".webm"];

export function AudioRecorder({
  onTranscriptReady,
  onAudioReady,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    audioUrlRef.current = audioUrl;
  }, [audioUrl]);

  // La demontare (ex. după validarea fișei) eliberăm tot ce ține audio în memorie:
  // URL-ul blob, microfonul și bucățile înregistrate.
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      const recorder = mediaRecorderRef.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        if (recorder.state !== "inactive") recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      audioChunksRef.current = [];
    };
  }, []);

  const startRecording = useCallback(async () => {
    try {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const supportedType = preferredTypes.find((t) =>
        MediaRecorder.isTypeSupported(t),
      );
      const mediaRecorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const mimeType =
          mediaRecorder.mimeType || supportedType || "audio/webm";
        const ext = mimeType.includes("mp4")
          ? "m4a"
          : mimeType.includes("ogg")
            ? "ogg"
            : "webm";
        const fileName = `registrare.${ext}`;
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        audioChunksRef.current = [];

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);

        if (blob.size === 0) {
          alert(
            "Nu s-au captat date audio. Mai încearcă o înregistrare de cel puțin 1-2 secunde.",
          );
          return;
        }

        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setAudioBlob(blob);
        setAudioFileName(fileName);
        onAudioReady(blob, fileName);
      };

      mediaRecorder.onerror = (event) => {
        console.error("Eroare MediaRecorder:", event);
        setIsRecording(false);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err: unknown) {
      console.error("Eroare acces microfon:", err);
      alert(
        "Nu s-a putut accesa microfonul. Asigurați-vă că aveți permisiunea activată.",
      );
    }
  }, [audioUrl, onAudioReady]);

  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      if (recorder.state === "recording") {
        recorder.requestData();
      }
      recorder.stop();
    }
    setIsRecording(false);
  }, []);

  const triggerFileUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (!ALLOWED_AUDIO_TYPES.includes(ext)) {
        alert("Format neacceptat. Folosiți .mp3, .wav, .m4a, .ogg sau .webm");
        return;
      }

      // permite reîncărcarea aceluiași fișier și nu păstrează referința în input
      e.target.value = "";
      if (audioUrl) URL.revokeObjectURL(audioUrl);

      setUploadedFileName(file.name);
      setAudioFileName(file.name);
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      setAudioBlob(file);
      onAudioReady(file, file.name);
    },
    [audioUrl, onAudioReady],
  );

  const handleProcess = useCallback(async () => {
    if (!audioBlob) return;

    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, audioFileName || "registrare.webm");

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Eroare server (${res.status})`);
      }

      const data = await res.json();
      if (data.transcript) {
        onTranscriptReady(data.transcript);
      }
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : String(err);
      alert("Eroare la transcriere: " + msg);
    } finally {
      setIsProcessing(false);
    }
  }, [audioBlob, audioFileName, onTranscriptReady]);

  const clearAudio = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setAudioBlob(null);
    setAudioFileName(null);
    setUploadedFileName(null);
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [audioUrl]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-white transition-all ${
              isRecording
                ? "bg-red-500 hover:bg-red-600 shadow-lg animate-pulse"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isRecording ? "⏹ Stop înregistrare" : "🎤 Înregistrează audio"}
          </button>
          <button
            onClick={triggerFileUpload}
            disabled={isProcessing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all disabled:opacity-50"
          >
            📁 Încarcă fișier audio
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,.wav,.m4a,.ogg,.webm"
            onChange={handleFileUpload}
            className="hidden"
          />
          {uploadedFileName && (
            <span className="text-xs text-gray-500">
              Fișier: {uploadedFileName}
            </span>
          )}
        </div>

        {isRecording && (
          <div className="flex items-center gap-3 px-4 py-2 bg-amber-50 rounded-lg border border-amber-100">
            <span className="text-red-500 font-mono font-bold">
              {formatTime(recordingTime)}
            </span>
            <span className="text-sm text-gray-600">
              Înregistrare în curs...
            </span>
          </div>
        )}

        {audioUrl && !isRecording && (
          <div className="flex items-center gap-3 px-4 py-2 bg-blue-50 rounded-lg border border-blue-100">
            <audio key={audioUrl} controls src={audioUrl} className="flex-1">
              Browserul nu suportă redarea audio.
            </audio>
            <button
              onClick={clearAudio}
              className="text-red-500 hover:text-red-700"
            >
              Șterge
            </button>
          </div>
        )}

        <button
          onClick={handleProcess}
          disabled={!audioUrl || isProcessing}
          className={`w-full px-6 py-3 rounded-lg font-semibold text-white transition-all disabled:opacity-50 ${
            audioUrl && !isProcessing
              ? "bg-green-600 hover:bg-green-700 shadow-md"
              : "bg-gray-300 text-gray-500"
          }`}
        >
          {isProcessing ? "Procesez..." : "🔍 Procesează consultația"}
        </button>
      </div>
    </div>
  );
}
