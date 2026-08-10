import type { ExportPayload, ProcessResponse } from "@/utils/types";

function getApiBaseUrl() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  if (typeof window !== "undefined") {
    const { hostname } = window.location;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return "http://127.0.0.1:8000";
    }
  }

  return "";
}

export async function removeBackground(file: File): Promise<ProcessResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${getApiBaseUrl()}/api/process`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await safeParseError(response));
  }

  return response.json();
}

export async function exportSticker(payload: ExportPayload): Promise<Blob> {
  const response = await fetch(`${getApiBaseUrl()}/api/export`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await safeParseError(response));
  }

  return response.blob();
}

async function safeParseError(response: Response) {
  try {
    const data = await response.json();
    return data.detail || "Falha ao processar a solicitação.";
  } catch {
    return "Falha ao processar a solicitação.";
  }
}
