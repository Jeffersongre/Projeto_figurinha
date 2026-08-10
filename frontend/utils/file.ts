const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX_DIMENSION = 1600;
const MAX_UPLOAD_SIZE_BYTES = 4 * 1024 * 1024;

export function isAcceptedFile(file: File) {
  return ACCEPTED_TYPES.includes(file.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
}

export async function normalizeImageFile(file: File): Promise<File> {
  let normalizedFile = file;

  if (file.type === "image/heic" || file.type === "image/heif" || /\.(heic|heif)$/i.test(file.name)) {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({
      blob: file,
      toType: "image/png",
      quality: 1,
    });

    const blob = Array.isArray(converted) ? converted[0] : converted;
    normalizedFile = new File([blob], replaceExt(file.name, "png"), { type: "image/png" });
  }

  return resizeImageIfNeeded(normalizedFile);
}

async function resizeImageIfNeeded(file: File): Promise<File> {
  const image = await loadImage(file);
  const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
  const shouldResize = largestSide > MAX_DIMENSION || file.size > MAX_UPLOAD_SIZE_BYTES;

  if (!shouldResize) {
    return file;
  }

  const scale = Math.min(1, MAX_DIMENSION / largestSide);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return file;
  }

  ctx.drawImage(image, 0, 0, width, height);

  const outputType = chooseOutputType(file.type);
  const extension = outputType === "image/png" ? "png" : "jpg";
  const blob = await canvasToBlob(canvas, outputType, outputType === "image/png" ? undefined : 0.9);

  return new File([blob], replaceExt(file.name, extension), { type: outputType });
}

function chooseOutputType(inputType: string) {
  if (inputType === "image/png") {
    return "image/png";
  }

  return "image/jpeg";
}

async function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Falha ao carregar a imagem para redimensionamento."));
    };

    image.src = objectUrl;
  });
}

async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Falha ao otimizar a imagem para upload."));
          return;
        }

        resolve(blob);
      },
      type,
      quality,
    );
  });
}

function replaceExt(filename: string, ext: string) {
  return filename.replace(/\.[^.]+$/, "") + `.${ext}`;
}
