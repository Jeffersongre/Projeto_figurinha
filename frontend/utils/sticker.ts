const STICKER_SIZE = 512;
const MAX_STATIC_WEBP_BYTES = 100 * 1024;

export type StickerRenderOptions = {
  imageSrc: string;
  scale: number;
  offsetX: number;
  offsetY: number;
  format: "png" | "webp";
};

export async function renderStickerBlob({ imageSrc, scale, offsetX, offsetY, format }: StickerRenderOptions) {
  const image = await loadImage(imageSrc);
  const canvas = document.createElement("canvas");
  canvas.width = STICKER_SIZE;
  canvas.height = STICKER_SIZE;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Não foi possível gerar a figurinha no navegador.");
  }

  ctx.clearRect(0, 0, STICKER_SIZE, STICKER_SIZE);
  const width = image.width * scale;
  const height = image.height * scale;
  const x = STICKER_SIZE / 2 - width / 2 + offsetX;
  const y = STICKER_SIZE / 2 - height / 2 + offsetY;
  ctx.drawImage(image, x, y, width, height);

  if (format === "png") {
    return canvasToBlob(canvas, "image/png");
  }

  return canvasToStickerWebP(canvas);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function canvasToStickerWebP(canvas: HTMLCanvasElement) {
  const qualities = [1, 0.96, 0.92, 0.88, 0.84, 0.8, 0.76, 0.72, 0.68, 0.64, 0.6];
  let fallbackBlob: Blob | null = null;

  for (const quality of qualities) {
    const blob = await canvasToBlob(canvas, "image/webp", quality);
    fallbackBlob = blob;

    if (blob.size <= MAX_STATIC_WEBP_BYTES) {
      return blob;
    }
  }

  if (!fallbackBlob) {
    throw new Error("Não foi possível gerar a figurinha em WebP.");
  }

  return fallbackBlob;
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Falha ao converter a figurinha."));
          return;
        }

        resolve(blob);
      },
      type,
      quality,
    );
  });
}

async function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Falha ao carregar a imagem editada."));
    image.src = src;
  });
}
