"use client";

import { Eraser, Paintbrush, RotateCcw, Scissors } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type CleanupCanvasProps = {
  sourceImageSrc: string;
  onImageChange: (imageSrc: string) => void;
};

type BrushMode = "erase" | "restore";

type ImageBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const CANVAS_SIZE = 512;

export function CleanupCanvas({ sourceImageSrc, onImageChange }: CleanupCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const workingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boundsRef = useRef<ImageBounds | null>(null);
  const drawingRef = useRef(false);
  const cursorRef = useRef<{ x: number; y: number; visible: boolean }>({ x: 0, y: 0, visible: false });
  const [mode, setMode] = useState<BrushMode>("erase");
  const [brushSize, setBrushSize] = useState(28);

  const brushLabel = useMemo(() => `${brushSize}px`, [brushSize]);

  const drawVisibleCanvas = useCallback(() => {
    const visibleCanvas = canvasRef.current;
    const workingCanvas = workingCanvasRef.current;
    if (!visibleCanvas || !workingCanvas) return;

    const ctx = visibleCanvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const fitScale = Math.min(CANVAS_SIZE / workingCanvas.width, CANVAS_SIZE / workingCanvas.height);
    const drawWidth = workingCanvas.width * fitScale;
    const drawHeight = workingCanvas.height * fitScale;
    const drawX = (CANVAS_SIZE - drawWidth) / 2;
    const drawY = (CANVAS_SIZE - drawHeight) / 2;
    boundsRef.current = { x: drawX, y: drawY, width: drawWidth, height: drawHeight };

    ctx.drawImage(workingCanvas, drawX, drawY, drawWidth, drawHeight);

    if (cursorRef.current.visible) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cursorRef.current.x, cursorRef.current.y, brushSize / 2, 0, Math.PI * 2);
      ctx.strokeStyle = mode === "erase" ? "#ef4444" : "#10b981";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.restore();
    }
  }, [brushSize, mode]);

  useEffect(() => {
    let active = true;
    const image = new Image();
    image.src = sourceImageSrc;

    image.onload = () => {
      if (!active) return;

      const baseCanvas = document.createElement("canvas");
      baseCanvas.width = image.width;
      baseCanvas.height = image.height;
      const baseCtx = baseCanvas.getContext("2d");
      baseCtx?.drawImage(image, 0, 0);
      baseCanvasRef.current = baseCanvas;

      const workingCanvas = document.createElement("canvas");
      workingCanvas.width = image.width;
      workingCanvas.height = image.height;
      const workingCtx = workingCanvas.getContext("2d");
      workingCtx?.drawImage(image, 0, 0);
      workingCanvasRef.current = workingCanvas;

      cursorRef.current = { x: 0, y: 0, visible: false };
      drawVisibleCanvas();
      onImageChange(workingCanvas.toDataURL("image/png"));
    };

    return () => {
      active = false;
    };
  }, [drawVisibleCanvas, onImageChange, sourceImageSrc]);

  const commitImage = useCallback(() => {
    if (!workingCanvasRef.current) return;
    onImageChange(workingCanvasRef.current.toDataURL("image/png"));
  }, [onImageChange]);

  const mapPointerToImage = useCallback((event: PointerEvent) => {
    const canvas = canvasRef.current;
    const workingCanvas = workingCanvasRef.current;
    const bounds = boundsRef.current;
    if (!canvas || !workingCanvas || !bounds) return null;

    const rect = canvas.getBoundingClientRect();
    const canvasX = ((event.clientX - rect.left) / rect.width) * CANVAS_SIZE;
    const canvasY = ((event.clientY - rect.top) / rect.height) * CANVAS_SIZE;

    cursorRef.current = { x: canvasX, y: canvasY, visible: true };

    if (canvasX < bounds.x || canvasX > bounds.x + bounds.width || canvasY < bounds.y || canvasY > bounds.y + bounds.height) {
      drawVisibleCanvas();
      return null;
    }

    const imageX = ((canvasX - bounds.x) / bounds.width) * workingCanvas.width;
    const imageY = ((canvasY - bounds.y) / bounds.height) * workingCanvas.height;
    drawVisibleCanvas();
    return { imageX, imageY };
  }, [drawVisibleCanvas]);

  const applyBrush = useCallback(
    (imageX: number, imageY: number) => {
      const workingCanvas = workingCanvasRef.current;
      const baseCanvas = baseCanvasRef.current;
      if (!workingCanvas || !baseCanvas) return;

      const workingCtx = workingCanvas.getContext("2d");
      if (!workingCtx) return;

      const fitScale = Math.min(CANVAS_SIZE / workingCanvas.width, CANVAS_SIZE / workingCanvas.height);
      const brushRadiusInImage = (brushSize / 2) / fitScale;

      if (mode === "erase") {
        workingCtx.save();
        workingCtx.globalCompositeOperation = "destination-out";
        workingCtx.beginPath();
        workingCtx.arc(imageX, imageY, brushRadiusInImage, 0, Math.PI * 2);
        workingCtx.fill();
        workingCtx.restore();
      } else {
        workingCtx.save();
        workingCtx.beginPath();
        workingCtx.arc(imageX, imageY, brushRadiusInImage, 0, Math.PI * 2);
        workingCtx.clip();
        workingCtx.drawImage(baseCanvas, 0, 0);
        workingCtx.restore();
      }

      drawVisibleCanvas();
    },
    [brushSize, drawVisibleCanvas, mode],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handlePointerDown = (event: PointerEvent) => {
      const mapped = mapPointerToImage(event);
      if (!mapped) return;

      drawingRef.current = true;
      canvas.setPointerCapture(event.pointerId);
      applyBrush(mapped.imageX, mapped.imageY);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const mapped = mapPointerToImage(event);
      if (!mapped) return;
      if (!drawingRef.current) return;

      applyBrush(mapped.imageX, mapped.imageY);
    };

    const finishDrawing = (event: PointerEvent) => {
      cursorRef.current.visible = false;
      drawVisibleCanvas();
      if (drawingRef.current) {
        drawingRef.current = false;
        commitImage();
      }
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    };

    const handlePointerLeave = () => {
      cursorRef.current.visible = false;
      drawVisibleCanvas();
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", finishDrawing);
    canvas.addEventListener("pointercancel", finishDrawing);
    canvas.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", finishDrawing);
      canvas.removeEventListener("pointercancel", finishDrawing);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [applyBrush, commitImage, drawVisibleCanvas, mapPointerToImage]);

  const handleReset = () => {
    const baseCanvas = baseCanvasRef.current;
    const workingCanvas = workingCanvasRef.current;
    if (!baseCanvas || !workingCanvas) return;

    const workingCtx = workingCanvas.getContext("2d");
    if (!workingCtx) return;

    workingCtx.clearRect(0, 0, workingCanvas.width, workingCanvas.height);
    workingCtx.drawImage(baseCanvas, 0, 0);
    drawVisibleCanvas();
    commitImage();
  };

  return (
    <div className="space-y-4 rounded-3xl bg-white p-6 shadow-soft">
      <div className="flex items-center gap-3 text-slate-900">
        <Scissors className="h-5 w-5 text-brand-600" />
        <div>
          <h3 className="text-base font-semibold">Refino manual do recorte</h3>
          <p className="text-sm text-slate-500">Apague sobras ou restaure detalhes como cabelo, barba e objetos finos.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("erase")}
          className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
            mode === "erase" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Eraser className="h-4 w-4" />
            Apagar sobra
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode("restore")}
          className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
            mode === "restore" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Paintbrush className="h-4 w-4" />
            Restaurar detalhe
          </span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-200"
        >
          <span className="inline-flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Resetar recorte
          </span>
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>Tamanho do pincel</span>
          <span>{brushLabel}</span>
        </div>
        <input
          type="range"
          min={12}
          max={80}
          step={1}
          value={brushSize}
          onChange={(event) => setBrushSize(Number(event.target.value))}
          className="w-full accent-brand-600"
        />
      </div>

      <div className="checkerboard rounded-[32px] border border-slate-200 p-3">
        <canvas ref={canvasRef} width={CANVAS_SIZE} height={CANVAS_SIZE} className="h-full w-full rounded-[24px] bg-transparent" />
      </div>
    </div>
  );
}
