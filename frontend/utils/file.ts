const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export function isAcceptedFile(file: File) {
  return ACCEPTED_TYPES.includes(file.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
}

export async function normalizeImageFile(file: File): Promise<File> {
  if (file.type === "image/heic" || file.type === "image/heif" || /\.(heic|heif)$/i.test(file.name)) {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({
      blob: file,
      toType: "image/png",
      quality: 1,
    });

    const blob = Array.isArray(converted) ? converted[0] : converted;
    return new File([blob], replaceExt(file.name, "png"), { type: "image/png" });
  }

  return file;
}

function replaceExt(filename: string, ext: string) {
  return filename.replace(/\.[^.]+$/, "") + `.${ext}`;
}
