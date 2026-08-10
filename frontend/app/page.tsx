"use client";

import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { CleanupCanvas } from "@/components/CleanupCanvas";
import { ControlPanel } from "@/components/ControlPanel";
import { LuffyErrorCard } from "@/components/LuffyErrorCard";
import { ProgressBar } from "@/components/ProgressBar";
import { StickerCanvas } from "@/components/StickerCanvas";
import { UploadZone } from "@/components/UploadZone";
import { removeBackground } from "@/utils/api";
import { isAcceptedFile, normalizeImageFile } from "@/utils/file";
import { downloadBlob, renderStickerBlob } from "@/utils/sticker";
import type { ProcessResponse } from "@/utils/types";

const MAX_STATIC_WEBP_BYTES = 100 * 1024;

export default function HomePage() {
  const [processing, setProcessing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessResponse | null>(null);
  const [editedImageSrc, setEditedImageSrc] = useState("");
  const [scale, setScale] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  const processedImageSrc = useMemo(() => {
    if (!result) return "";
    return `data:${result.mime_type};base64,${result.image_base64}`;
  }, [result]);

  const activeImageSrc = editedImageSrc || processedImageSrc;

  useEffect(() => {
    function handleWindowError(event: ErrorEvent) {
      setError(event.message || "Falha inesperada ao processar a solicitação.");
    }

    function handleUnhandledRejection(event: PromiseRejectionEvent) {
      const reason =
        event.reason instanceof Error
          ? event.reason.message
          : typeof event.reason === "string"
            ? event.reason
            : "Falha inesperada ao processar a solicitação.";

      setError(reason);
    }

    window.addEventListener("error", handleWindowError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleWindowError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  async function handleFileSelect(file: File) {
    setError(null);
    setNotice(null);
    setResult(null);
    setEditedImageSrc("");

    if (!isAcceptedFile(file)) {
      setError("Formato inválido. Envie JPG, PNG, WebP ou HEIC.");
      return;
    }

    try {
      setProcessing(true);
      setProgress(10);
      const normalizedFile = await normalizeImageFile(file);
      setProgress(35);
      const processed = await removeBackground(normalizedFile);
      const nextImageSrc = `data:${processed.mime_type};base64,${processed.image_base64}`;
      setProgress(100);
      setResult(processed);
      setEditedImageSrc(nextImageSrc);
      setScale(1);
      setOffsetX(0);
      setOffsetY(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar imagem.");
    } finally {
      setProcessing(false);
      window.setTimeout(() => setProgress(0), 500);
    }
  }

  async function handleExport(format: "png" | "webp") {
    if (!activeImageSrc) return;

    try {
      setError(null);
      setNotice(null);
      setExporting(true);
      const blob = await generateStickerBlob(format);
      downloadBlob(blob, `sticker-maker.${format}`);

      if (format === "webp" && blob.size > MAX_STATIC_WEBP_BYTES) {
        setNotice("Geramos o WebP, mas ele ficou acima de 100 KB. Em alguns fluxos do WhatsApp, pode ser melhor reduzir a escala.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao exportar figurinha.");
    } finally {
      setExporting(false);
    }
  }

  async function handleShareWhatsApp() {
    if (!activeImageSrc) return;

    let stickerBlob: Blob | null = null;

    try {
      setError(null);
      setNotice(null);
      setSharing(true);

      stickerBlob = await generateStickerBlob("webp");
      const file = new File([stickerBlob], "sticker-maker.webp", { type: "image/webp" });

      if (typeof navigator !== "undefined" && "share" in navigator) {
        const shareData = {
          title: "Minha figurinha",
          text: "Compartilhe sua figurinha no WhatsApp",
          files: [file],
        };

        if (!("canShare" in navigator) || navigator.canShare(shareData)) {
          await navigator.share(shareData);
          setNotice("Compartilhamento aberto. Escolha o WhatsApp para enviar sua figurinha.");
          return;
        }
      }

      downloadBlob(stickerBlob, "sticker-maker.webp");
      setNotice("Seu navegador não compartilhou direto. Baixamos o WebP para você enviar no WhatsApp.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      if (stickerBlob) {
        downloadBlob(stickerBlob, "sticker-maker.webp");
        setNotice("O compartilhamento falhou, mas a figurinha WebP foi baixada para envio manual.");
      } else {
        setError(err instanceof Error ? err.message : "Erro ao preparar a figurinha para compartilhar.");
      }
    } finally {
      setSharing(false);
    }
  }

  async function generateStickerBlob(format: "png" | "webp") {
    if (!activeImageSrc) {
      throw new Error("Nenhuma figurinha foi processada ainda.");
    }

    return renderStickerBlob({
      imageSrc: activeImageSrc,
      scale,
      offsetX,
      offsetY,
      format,
    });
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#e0f2fe,transparent_35%),linear-gradient(to_bottom,#f8fafc,#eef2ff)]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-10 sm:px-6 lg:px-8">
        <section className="mb-8 flex flex-col justify-between gap-6 rounded-[32px] bg-white/80 p-8 shadow-soft backdrop-blur lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-2 text-sm font-medium text-brand-700">
              <Sparkles className="h-4 w-4" />
              GREGÓRIO
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Crie figurinhas com recorte limpo, ajuste manual e envio fácil.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Remova o fundo com IA, refine o recorte manualmente e compartilhe sua figurinha em um canvas 512x512 pronto para WhatsApp.
            </p>
          </div>
          <div className="rounded-3xl bg-slate-950 px-5 py-4 text-sm text-slate-100">
            IA para acelerar, edição manual para caprichar.
          </div>
        </section>

        <div className="grid flex-1 gap-8 lg:grid-cols-[420px,1fr]">
          <div className="space-y-6">
            <UploadZone onFileSelect={handleFileSelect} disabled={processing || exporting || sharing} />

            {processing && (
              <div className="rounded-3xl bg-white p-6 shadow-soft">
                <div className="mb-4 flex items-center gap-3 text-slate-700">
                  <LoaderCircle className="h-5 w-5 animate-spin" />
                  <span className="font-medium">Processando imagem</span>
                </div>
                <ProgressBar value={progress} label="Removendo fundo e preparando a figurinha" />
              </div>
            )}

            {notice && <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}

            {result && (
              <CleanupCanvas
                key={result.id}
                sourceImageSrc={processedImageSrc}
                onImageChange={(nextImageSrc) => setEditedImageSrc(nextImageSrc)}
              />
            )}

            {result && (
              <ControlPanel
                scale={scale}
                setScale={setScale}
                onReset={() => {
                  setScale(1);
                  setOffsetX(0);
                  setOffsetY(0);
                }}
                onExport={handleExport}
                onShareWhatsApp={handleShareWhatsApp}
                exporting={exporting}
                sharing={sharing}
              />
            )}
          </div>

          <section className="rounded-[32px] bg-white p-6 shadow-soft sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Prévia da figurinha</h2>
                <p className="mt-1 text-sm text-slate-500">Arraste para reposicionar e use o controle para ajustar a escala.</p>
              </div>
              <div className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                512 x 512
              </div>
            </div>

            <div className="mx-auto max-w-[512px]">
              {result ? (
                <StickerCanvas
                  imageSrc={activeImageSrc}
                  scale={scale}
                  offsetX={offsetX}
                  offsetY={offsetY}
                  onDrag={(nextX, nextY) => {
                    setOffsetX(nextX);
                    setOffsetY(nextY);
                  }}
                />
              ) : (
                <div className="checkerboard flex aspect-square items-center justify-center rounded-[32px] border border-dashed border-slate-300 p-6 text-center text-slate-500">
                  A prévia aparecerá aqui após o processamento da imagem.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {error && <LuffyErrorCard message={error} onClose={() => setError(null)} />}
    </main>
  );
}

