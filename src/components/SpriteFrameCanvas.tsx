import { useEffect, useRef } from 'react';

interface SpriteFrameCanvasProps {
  sheetCanvas: HTMLCanvasElement | null;
  /** Frame rectangle in 1× logical sprite-sheet coordinates */
  frame: { x: number; y: number; w: number; h: number; offsetX?: number; offsetY?: number };
  /** Logical display scale (e.g. 4 means 4 screen pixels per 1× sprite pixel) */
  scale: number;
  /** Backing pixel density of sheetCanvas (1 for classic 1×, 2 for High-Density 2×) */
  pixelDensity?: 1 | 2;
  boxWidth?: number;
  boxHeight?: number;
  /** Safe padding in 1× logical pixels around the frame (e.g. 4 for Knights so crests never clip) */
  margin?: number;
  className?: string;
}

/**
 * Renders a single cropped frame from a 1× or High-Density 2× sprite sheet canvas
 * at a strict integer sub-pixel scale using nearest-neighbor blitting (zero bilinear blur).
 */
export function SpriteFrameCanvas({
  sheetCanvas,
  frame,
  scale,
  pixelDensity = 1,
  boxWidth,
  boxHeight,
  margin = 0,
  className = '',
}: SpriteFrameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Strict integer multiple per backing pixel so HD 2× sub-pixels never blur or shimmer
  const subScale = Math.max(1, Math.round(scale / pixelDensity));
  const effectiveLogicalScale = pixelDensity * subScale;

  const extraPadY = Math.max(0, -(frame.offsetY ?? 0));
  const logicalBoxW = boxWidth ?? frame.w + margin * 2 + (pixelDensity === 2 ? 2 : 0);
  const logicalBoxH = boxHeight ?? frame.h + extraPadY + margin * 2 + (pixelDensity === 2 ? 2 : 0);

  const canvasW = logicalBoxW * effectiveLogicalScale;
  const canvasH = logicalBoxH * effectiveLogicalScale;

  useEffect(() => {
    const el = canvasRef.current;
    if (!el || !sheetCanvas) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, el.width, el.height);
    ctx.imageSmoothingEnabled = false;

    const d = pixelDensity;
    // Include 1 backing HD pixel around tight bounds so the 1px dark outer silhouette is never clipped
    const outlinePad = d === 2 ? 1 : 0;

    const sx = Math.max(0, (frame.x - margin) * d - outlinePad);
    const sy = Math.max(0, (frame.y - margin) * d - outlinePad);
    const targetRight = Math.min(
      sheetCanvas.width,
      (frame.x + frame.w + margin) * d + outlinePad
    );
    const targetBottom = Math.min(
      sheetCanvas.height,
      (frame.y + frame.h + Math.min(2, margin)) * d + outlinePad
    );
    const sw = Math.max(1, targetRight - sx);
    const sh = Math.max(1, targetBottom - sy);

    const drawW = sw * subScale;
    const drawH = sh * subScale;

    // Align feet toward bottom-center on integer backing-pixel boundaries,
    // applying optional per-frame logical offsets so FX extending below feet never cause vertical jumping
    const dx =
      Math.floor((el.width - drawW) / 2) +
      Math.round((frame.offsetX ?? 0) * effectiveLogicalScale);
    const dy =
      Math.floor(el.height - drawH - subScale) +
      Math.round((frame.offsetY ?? 0) * effectiveLogicalScale);

    ctx.drawImage(sheetCanvas, sx, sy, sw, sh, dx, dy, drawW, drawH);
  }, [sheetCanvas, frame, pixelDensity, subScale, effectiveLogicalScale, canvasW, canvasH, margin]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasW}
      height={canvasH}
      className={`pixelated block ${className}`}
    />
  );
}
