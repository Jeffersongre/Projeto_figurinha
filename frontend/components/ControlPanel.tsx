"use client";

import { Download, MessageCircle, RotateCcw } from "lucide-react";

type ControlPanelProps = {
  scale: number;
  setScale: (value: number) => void;
  onReset: () => void;
  onExport: (format: "png" | "webp") => void;
  onShareWhatsApp: () => void;
  exporting: boolean;
  sharing: boolean;
};

export function ControlPanel({
  scale,
  setScale,
  onReset,
  onExport,
  onShareWhatsApp,
  exporting,
  sharing,
}: ControlPanelProps) {
  return (
    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-soft">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Escala</h3>
          <span className="text-sm font-medium text-slate-700">{scale.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min={0.2}
          max={3}
          step={0.01}
          value={scale}
          onChange={(event) => setScale(Number(event.target.value))}
          className="w-full accent-brand-600"
        />
      </div>

      <button
        type="button"
        onClick={onReset}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <RotateCcw className="h-4 w-4" />
        Resetar posição
      </button>

      <button
        type="button"
        onClick={onShareWhatsApp}
        disabled={exporting || sharing}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
      >
        <MessageCircle className="h-4 w-4" />
        {sharing ? "Preparando figurinha..." : "Compartilhar no WhatsApp"}
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onExport("png")}
          disabled={exporting || sharing}
          className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          Exportar PNG
        </button>
        <button
          type="button"
          onClick={() => onExport("webp")}
          disabled={exporting || sharing}
          className="flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          Exportar WebP
        </button>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        Em celulares compatíveis, o botão abre o compartilhamento nativo e você escolhe o WhatsApp. Se o
        navegador bloquear isso, baixamos o arquivo WebP para envio manual.
      </p>
    </div>
  );
}
