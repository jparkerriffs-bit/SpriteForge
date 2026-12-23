import { YELLOW_FRAME_MANIFEST } from './yellowManifest';
import type { ColorRamp, GeneralConfig, SpriteBounds } from './types';

export interface AnalyzedYellowSheet {
  width: number;
  height: number;
  originalData: ImageData;
  channels: Uint8Array;
  spriteIds: Int16Array;
  sprites: SpriteBounds[];
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rampToRgbArray(ramp: ColorRamp): [RGB, RGB, RGB, RGB, RGB] {
  return [
    hexToRgb(ramp.shadow),
    hexToRgb(ramp.dark),
    hexToRgb(ramp.mid),
    hexToRgb(ramp.light),
    hexToRgb(ramp.highlight),
  ];
}

function sampleRamp(stops: [RGB, RGB, RGB, RGB, RGB], t: number): RGB {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * 4;
  const idx = Math.min(3, Math.floor(scaled));
  const frac = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return {
    r: Math.round(a.r + (b.r - a.r) * frac),
    g: Math.round(a.g + (b.g - a.g) * frac),
    b: Math.round(a.b + (b.b - a.b) * frac),
  };
}

function rgbLuminance(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * Exact channel classifier tuned specifically to the 54-color Original Yellow Shaman RGBA palette:
 *   0 = Transparent
 *   1 = Carved Mask Body & Khaki/Olive Highlights (#bfb383 .. #433b2b, #332b1b .. #0b0b07)
 *   2 = Deep Mask Crevices, Eye-Slits & Dark Charcoal Outlines (#0b0f0b, #072713, #171b17 .. #677767)
 *   3 = Golden Yellow Ceremonial Garment, Cuffs & Gold Bands (#fbd75f, #dbb33f, #bf9327, #a37713, #87531b)
 *   4 = Warm Bronze Skin (#df9773, #bf8367, #9f6b5b, #734b43, #533733, #432b2b, #331717)
 *   5 = Staff Wood & Warm Brown (#87674b, #7b5f43, #6b533b, #5b4733, #4b3b2b, #3f3323)
 *   6 = Red-Bronze Sun-Spoke Accents (#6b371f, #4f231b, #3f0707, #2b1000)
 *   7 = Magenta Lightning & Phase-Warp Ghost FX (#d7afd7, #c78bc7, #b367b7, #a343a7, #873787, #672b67)
 */
function classifyYellowPixel(r: number, g: number, b: number, a: number): number {
  if (a < 10) return 0;

  // 1. Magenta lightning arcs & phase-warp ghost silhouettes
  if (r >= 95 && b >= 95 && r > g + 18 && b > g + 18) {
    return 7;
  }

  // 2. Exact Golden Yellow garment / cuffs / sun-spoke gold bands
  if (
    (r === 251 && g === 215 && b === 95) ||
    (r === 219 && g === 179 && b === 63) ||
    (r === 191 && g === 147 && b === 39) ||
    (r === 163 && g === 119 && b === 19) ||
    (r === 135 && g === 83 && b === 27)
  ) {
    return 3;
  }

  // 3. Exact Red-Bronze sun-spoke crimson accents
  if (
    (r === 107 && g === 55 && b === 31) ||
    (r === 79 && g === 35 && b === 27) ||
    (r === 63 && g === 7 && b === 7) ||
    (r === 43 && g === 16 && b === 0)
  ) {
    return 6;
  }

  // 4. Exact 7 Warm Bronze Skin tones
  if (
    (r === 223 && g === 151 && b === 115) ||
    (r === 191 && g === 131 && b === 103) ||
    (r === 159 && g === 107 && b === 91) ||
    (r === 115 && g === 75 && b === 67) ||
    (r === 83 && g === 55 && b === 51) ||
    (r === 67 && g === 43 && b === 43) ||
    (r === 51 && g === 23 && b === 23)
  ) {
    return 4;
  }

  // 5. Deep charcoal, dark green eye-slits & dark steel outlines
  if (
    (r === 7 && g === 39 && b === 19) ||
    (g >= r && g >= b && r <= 105) ||
    (r <= 36 && g <= 42 && b <= 36 && Math.abs(r - b) <= 8)
  ) {
    return 2;
  }

  // 6. Staff wood & warm cedar browns
  if (
    (r === 135 && g === 103 && b === 75) ||
    (r === 123 && g === 95 && b === 67) ||
    (r === 107 && g === 83 && b === 59) ||
    (r === 91 && g === 71 && b === 51) ||
    (r === 75 && g === 59 && b === 43) ||
    (r === 63 && g === 51 && b === 35)
  ) {
    return 5;
  }

  // 7. Carved dark-wood mask body & khaki-olive highlights
  return 1;
}

/**
 * Analyzes the packed OriginalYellowSheet.png using the exact 265-frame manifest.
 */
export function analyzeYellowSpriteSheet(imageData: ImageData): AnalyzedYellowSheet {
  const { width, height, data } = imageData;
  const total = width * height;
  const channels = new Uint8Array(total);
  const spriteIds = new Int16Array(total);
  spriteIds.fill(-1);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    channels[i] = classifyYellowPixel(data[o], data[o + 1], data[o + 2], data[o + 3]);
  }

  const sprites: SpriteBounds[] = [];

  for (const rect of YELLOW_FRAME_MANIFEST) {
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
        const ch = channels[idx];
        if (ch === 0) continue;
        spriteIds[idx] = rect.id;
        area++;
        if (ch === 1 || ch === 6) featherCount++;
        else if (ch === 3) garmentCount++;
        else if (ch === 7) magicCount++;

        // Head / sun-mask pixels sit in the upper ~50% of the sprite
        if (y <= rect.y + rect.h * 0.52 && (ch === 1 || ch === 2 || ch === 6)) {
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
    channels,
    spriteIds,
    sprites,
  };
}

/**
 * Renders the 265-frame Original Yellow sprite sheet or any custom-colored Sun-Mask variant.
 */
export function renderYellowSpriteSheet(
  analyzed: AnalyzedYellowSheet,
  config: GeneralConfig
): ImageData {
  const { width, height, originalData, channels, spriteIds, sprites } = analyzed;
  const out = new ImageData(new Uint8ClampedArray(originalData.data), width, height);

  // Original Yellow returns the exact untouched 265-frame reference sheet
  if (config.isOriginal) {
    return out;
  }

  const maskStops = rampToRgbArray(config.ramps.feather);
  const innerStops = rampToRgbArray(config.ramps.headdressInner);
  const garmentStops = rampToRgbArray(config.ramps.garment);
  const trimStops = rampToRgbArray(config.ramps.trim);
  const skinStops = rampToRgbArray(config.ramps.skin);
  const woodStops = rampToRgbArray(config.ramps.wood);
  const magicStops = rampToRgbArray(config.ramps.magic);
  const spokeStops = rampToRgbArray(config.ramps.crestAccent);

  const src = originalData.data;
  const dst = out.data;

  // Per-sprite head boundary lookup so yellow sun-spoke bands can use `trim` while lower garment uses `garment`
  const headBottomY = new Float32Array(sprites.length);
  for (let i = 0; i < sprites.length; i++) {
    const sp = sprites[i];
    headBottomY[i] = sp.y + sp.h * 0.44;
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const ch = channels[idx];
      if (ch === 0) continue;

      const o = idx * 4;
      const r = src[o];
      const g = src[o + 1];
      const b = src[o + 2];
      const lum = rgbLuminance(r, g, b);
      const spId = spriteIds[idx];
      const isGhost = spId >= 0 && sprites[spId]?.isPhaseGhost;
      const inHeadBand = spId >= 0 && y < headBottomY[spId];

      let mapped: RGB;

      if (isGhost || ch === 7) {
        // Normalize magenta lightning/phase-ghost luminance (0.24 .. 0.78 -> 0.08 .. 1.0)
        const t = Math.max(0, Math.min(1, (lum - 0.22) / 0.56));
        mapped = sampleRamp(magicStops, t);
      } else if (ch === 3) {
        // Golden yellow: sun-spoke bands in head use `trim`, ceremonial top/loincloth/cuffs use `garment`
        const t = Math.max(0, Math.min(1, (lum - 0.34) / 0.5));
        mapped = sampleRamp(inHeadBand ? trimStops : garmentStops, t);
      } else if (ch === 6) {
        // Red-bronze sun-spokes & mask crest stripes
        const t = Math.max(0, Math.min(1, (lum - 0.08) / 0.28));
        mapped = sampleRamp(spokeStops, t);
      } else if (ch === 4) {
        // Warm skin tones
        const t = Math.max(0, Math.min(1, (lum - 0.12) / 0.56));
        mapped = sampleRamp(skinStops, t);
      } else if (ch === 5) {
        // Staff & cedar wood
        const t = Math.max(0, Math.min(1, (lum - 0.18) / 0.28));
        mapped = sampleRamp(woodStops, t);
      } else if (ch === 2) {
        // Deep crevices / eye-slits / dark outlines
        const t = Math.max(0, Math.min(1, lum / 0.36));
        mapped = sampleRamp(innerStops, t);
      } else {
        // Carved mask body & khaki highlights (channel 1)
        const t = Math.max(0, Math.min(1, (lum - 0.05) / 0.64));
        mapped = sampleRamp(maskStops, t);
      }

      dst[o] = mapped.r;
      dst[o + 1] = mapped.g;
      dst[o + 2] = mapped.b;
    }
  }

  return out;
}
