"use client";

import { useEffect, useMemo, useRef } from "react";

type StickerCanvasProps = {
  imageSrc: string;
  scale: number;
  offsetX: number;
  offsetY: number;
  onDrag: (offsetX: number, offsetY: number) => void;
};

const CANVAS_SIZE = 512;

export function StickerCanvas({ imageSrc, scale, offsetX, offsetY, onDrag }: StickerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useMemo(() => {
    const image = new Image();
    image.src = imageSrc;
    return image;
  }, [imageSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      const width = imgRef.width * scale;
      const height = imgRef.height * scale;
      const x = CANVAS_SIZE / 2 - width / 2 + offsetX;
      const y = CANVAS_SIZE / 2 - height / 2 + offsetY;

      ctx.drawImage(imgRef, x, y, width, height);
    };

    if (imgRef.complete) {
      draw();
    } else {
      imgRef.onload = draw;
    }
  }, [imgRef, offsetX, offsetY, scale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let dragging = false;
    let startX = 0;
    let startY = 0;

    const handlePointerDown = (event: PointerEvent) => {
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const deltaX = event.clientX - startX;
      const deltaY = event.clientY - startY;
      startX = event.clientX;
      startY = event.clientY;
      onDrag(offsetX + deltaX, offsetY + deltaY);
    };

    const handlePointerUp = (event: PointerEvent) => {
      dragging = false;
      canvas.releasePointerCapture(event.pointerId);
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointerleave", handlePointerUp);

    return () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointerleave", handlePointerUp);
    };
  }, [offsetX, offsetY, onDrag]);

  return (
    <div className="checkerboard rounded-[32px] border border-slate-200 p-3">
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="h-full w-full cursor-grab rounded-[24px] bg-transparent active:cursor-grabbing"
      />
    </div>
  );
}
