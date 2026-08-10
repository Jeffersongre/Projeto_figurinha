"use client";

import { ImageUp } from "lucide-react";

type UploadZoneProps = {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
};

export function UploadZone({ onFileSelect, disabled }: UploadZoneProps) {
  return (
    <label className="flex min-h-[240px] cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-soft transition hover:border-brand-400 hover:bg-brand-50/30">
      <input
        type="file"
        className="hidden"
        accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            onFileSelect(file);
          }
          event.currentTarget.value = "";
        }}
      />
      <div className="mb-4 rounded-2xl bg-brand-100 p-4 text-brand-700">
        <ImageUp className="h-8 w-8" />
      </div>
      <h2 className="text-xl font-semibold text-slate-900">Envie sua imagem</h2>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        Suporte para JPG, PNG, WebP e HEIC. O fundo será removido automaticamente com preservação de transparência.
      </p>
    </label>
  );
}
