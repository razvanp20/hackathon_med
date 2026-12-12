"use client";

import { useState } from "react";

export interface TranscriptDisplayProps {
  transcript: string;
  onCopy: () => void;
}

export function TranscriptDisplay({ transcript, onCopy }: TranscriptDisplayProps) {
  const [copied, setCopied] = useState(false);

  if (!transcript) return null;

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-5 bg-slate-50 border border-slate-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Transcriere brută
        </h3>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs text-teal-700 hover:text-teal-900 font-semibold transition-colors"
        >
          {copied ? "✓ Copiat!" : "📋 Copiază"}
        </button>
      </div>
      <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-700 font-mono leading-relaxed whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
        {transcript}
      </div>
    </div>
  );
}