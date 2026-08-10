export type ProcessResponse = {
  id: string;
  filename: string;
  mime_type: string;
  width: number;
  height: number;
  image_base64: string;
};

export type ExportPayload = {
  imageId: string;
  scale: number;
  offsetX: number;
  offsetY: number;
  format: "png" | "webp";
};
