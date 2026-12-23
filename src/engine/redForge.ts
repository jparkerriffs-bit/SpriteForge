import { RED_FRAME_MANIFEST } from './redManifest';
import type { SpriteBounds } from './types';

export interface AnalyzedRedSheet {
  width: number;
  height: number;
  originalData: ImageData;
  spriteIds: Int16Array;
  sprites: SpriteBounds[];
}

/**
 * Analyzes the packed OriginalRedSheet.png using the exact 265-frame manifest.
 * Produces per-pixel sprite ownership IDs (for clean HD 2x outline isolation)
 * and accurate SpriteBounds metadata for the Sheet Inspector & Animation Lab.
 */
export function analyzeRedSpriteSheet(imageData: ImageData): AnalyzedRedSheet {
  const { width, height, data } = imageData;
  const total = width * height;
  const spriteIds = new Int16Array(total);
  spriteIds.fill(-1);

  const sprites: SpriteBounds[] = [];

  for (const rect of RED_FRAME_MANIFEST) {
    let area = 0;
    let featherCount = 0;
    let garmentCount = 0;
    let magicCount = 0;

    let headSumX = 0;
    let headSumY = 0;
    let headMinX = rect.x + rect.w;
    let headMaxX = rect.x;
    let headMinY = rect.y + rect.h;
    let headMaxY = rect.y;
    let headCount = 0;

    for (let y = rect.y; y < rect.y + rect.h; y++) {
      for (let x = rect.x; x < rect.x + rect.w; x++) {
        const idx = y * width + x;
        const o = idx * 4;
        const a = data[o + 3];
        if (a < 10) continue;

        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];

        spriteIds[idx] = rect.id;
        area++;

        const isMagic = r >= 95 && b >= 95 && r > g + 18 && b > g + 18;
        const isCrimson = r >= 85 && r > g + 45 && r > b + 45;
        const isBoneOrHead = y <= rect.y + rect.h * 0.48 && !isMagic;

        if (isMagic) {
          magicCount++;
        } else if (isCrimson && y > rect.y + rect.h * 0.35) {
          garmentCount++;
        } else if (isBoneOrHead) {
          featherCount++;
        }

        if (isBoneOrHead) {
          headSumX += x;
          headSumY += y;
          headCount++;
          if (x < headMinX) headMinX = x;
          if (x > headMaxX) headMaxX = x;
          if (y < headMinY) headMinY = y;
          if (y > headMaxY) headMaxY = y;
        }
      }
    }

    const isPhaseGhost = area > 0 && magicCount / area > 0.6;
    const headCenterX = headCount > 0 ? headSumX / headCount : rect.x + rect.w * 0.5;
    const headCenterY = headCount > 0 ? headSumY / headCount : rect.y + rect.h * 0.28;
    const headRadiusX =
      headCount > 0 ? Math.max(4, (headMaxX - headMinX) * 0.5) : Math.max(4, rect.w * 0.32);
    const headRadiusY =
      headCount > 0 ? Math.max(4, (headMaxY - headMinY) * 0.5) : Math.max(4, rect.h * 0.22);

    sprites.push({
      id: rect.id,
      origNum: rect.origNum,
      groupIdx: rect.groupIdx,
      x: rect.x,
      y: rect.y,
      w: rect.w,
      h: rect.h,
      area,
      isPhaseGhost,
      headCenterX,
      headCenterY,
      headRadiusX,
      headRadiusY,
      upX: 0,
      upY: -1,
      featherCount,
      garmentCount,
      magicCount,
    });
  }

  return {
    width,
    height,
    originalData: imageData,
    spriteIds,
    sprites,
  };
}

/**
 * Returns an untouched copy of the 265-frame Original Red Shaman reference sheet.
 */
export function renderRedSpriteSheet(analyzed: AnalyzedRedSheet): ImageData {
  const { width, height, originalData } = analyzed;
  return new ImageData(new Uint8ClampedArray(originalData.data), width, height);
}
