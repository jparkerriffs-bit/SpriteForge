import type { ColorRamp, GeneralConfig, SpriteBounds } from './types';

type MaterialChannel =
  | 'transparent'
  | 'feather'
  | 'headdressInner'
  | 'garment'
  | 'trim'
  | 'skin'
  | 'wood'
  | 'magic';

const CHANNEL_TO_CODE: Record<MaterialChannel, number> = {
  transparent: 0,
  feather: 1,
  headdressInner: 2,
  garment: 3,
  trim: 4,
  skin: 5,
  wood: 6,
  magic: 7,
};

interface RGB {
  r: number;
  g: number;
  b: number;
}

// Exact 63 opaque colors present in BlueShaman_981c3fb4.png, grouped by anatomical channel & luminance rank [0..1]
const EXACT_PALETTE_MAP: Record<string, { ch: MaterialChannel; t: number }> = {
  // Headdress outer feathers (olive-tan plume ramp)
  '#0b0b07': { ch: 'feather', t: 0.02 },
  '#1b170f': { ch: 'feather', t: 0.08 },
  '#231b13': { ch: 'feather', t: 0.14 },
  '#332b1b': { ch: 'feather', t: 0.2 },
  '#332b1f': { ch: 'feather', t: 0.22 },
  '#433b2b': { ch: 'feather', t: 0.3 },
  '#534b37': { ch: 'feather', t: 0.39 },
  '#5f573f': { ch: 'feather', t: 0.47 },
  '#6f674b': { ch: 'feather', t: 0.56 },
  '#7f7757': { ch: 'feather', t: 0.66 },
  '#8f8363': { ch: 'feather', t: 0.75 },
  '#9f936f': { ch: 'feather', t: 0.84 },
  '#afa37b': { ch: 'feather', t: 0.92 },
  '#bfb383': { ch: 'feather', t: 1.0 },

  // Headdress inner collar / dark slate-sage rim / shadow face
  '#0b0f0b': { ch: 'headdressInner', t: 0.02 },
  '#072713': { ch: 'headdressInner', t: 0.09 },
  '#171b17': { ch: 'headdressInner', t: 0.14 },
  '#232723': { ch: 'headdressInner', t: 0.24 },
  '#2f332f': { ch: 'headdressInner', t: 0.34 },
  '#373f37': { ch: 'headdressInner', t: 0.44 },
  '#3f4b3f': { ch: 'headdressInner', t: 0.52 },
  '#4b574b': { ch: 'headdressInner', t: 0.62 },
  '#536353': { ch: 'headdressInner', t: 0.7 },
  '#5b6b5b': { ch: 'headdressInner', t: 0.78 },
  '#677767': { ch: 'headdressInner', t: 0.88 },
  '#778f77': { ch: 'headdressInner', t: 1.0 },

  // Royal Blue Garment / Loincloth / Crown Gem
  '#0f0f3b': { ch: 'garment', t: 0.04 },
  '#172343': { ch: 'garment', t: 0.14 },
  '#23336f': { ch: 'garment', t: 0.28 },
  '#2b3b9b': { ch: 'garment', t: 0.44 },
  '#333fcb': { ch: 'garment', t: 0.58 },
  '#4b53d3': { ch: 'garment', t: 0.72 },
  '#676fdf': { ch: 'garment', t: 0.86 },
  '#878beb': { ch: 'garment', t: 1.0 },

  // Gold Jewelry / Armbands / Trim
  '#87531b': { ch: 'trim', t: 0.12 },
  '#a37713': { ch: 'trim', t: 0.36 },
  '#bf9327': { ch: 'trim', t: 0.58 },
  '#dbb33f': { ch: 'trim', t: 0.8 },
  '#fbd75f': { ch: 'trim', t: 1.0 },

  // Skin Tones
  '#331717': { ch: 'skin', t: 0.04 },
  '#432b2b': { ch: 'skin', t: 0.16 },
  '#533733': { ch: 'skin', t: 0.28 },
  '#734b43': { ch: 'skin', t: 0.48 },
  '#9f6b5b': { ch: 'skin', t: 0.68 },
  '#bf8367': { ch: 'skin', t: 0.84 },
  '#df9773': { ch: 'skin', t: 1.0 },

  // Staff / Wood / Leather
  '#3f3323': { ch: 'wood', t: 0.12 },
  '#4b3b2b': { ch: 'wood', t: 0.26 },
  '#5b4733': { ch: 'wood', t: 0.44 },
  '#6b371f': { ch: 'wood', t: 0.52 },
  '#6b533b': { ch: 'wood', t: 0.64 },
  '#7b5f43': { ch: 'wood', t: 0.82 },
  '#87674b': { ch: 'wood', t: 1.0 },

  // Magenta Magic Lightning & Phase Silhouettes
  '#672b67': { ch: 'magic', t: 0.1 },
  '#873787': { ch: 'magic', t: 0.28 },
  '#a343a7': { ch: 'magic', t: 0.48 },
  '#b367b7': { ch: 'magic', t: 0.68 },
  '#c78bc7': { ch: 'magic', t: 0.85 },
  '#d7afd7': { ch: 'magic', t: 1.0 },
};

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    r.toString(16).padStart(2, '0') +
    g.toString(16).padStart(2, '0') +
    b.toString(16).padStart(2, '0')
  );
}

/** Sample a 5-stop pixel-art ColorRamp at t in [0..1] */
function sampleRamp(ramp: ColorRamp, t: number): RGB {
  const stops = [
    hexToRgb(ramp.shadow),
    hexToRgb(ramp.dark),
    hexToRgb(ramp.mid),
    hexToRgb(ramp.light),
    hexToRgb(ramp.highlight),
  ];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * 4;
  const idx = Math.min(3, Math.floor(scaled));
  const f = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return {
    r: Math.round(a.r + (b.r - a.r) * f),
    g: Math.round(a.g + (b.g - a.g) * f),
    b: Math.round(a.b + (b.b - a.b) * f),
  };
}

function classifyFallback(r: number, g: number, b: number): { ch: MaterialChannel; t: number } {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (b > r + 25 && b > g + 15) return { ch: 'garment', t: Math.min(1, lum * 1.35) };
  if (r > g + 25 && b > g + 15) return { ch: 'magic', t: Math.min(1, lum * 1.25) };
  if (r > b + 50 && g > b + 30) return { ch: 'trim', t: Math.min(1, lum * 1.25) };
  if (g >= r - 6 && g >= b) return { ch: 'headdressInner', t: Math.min(1, lum * 1.6) };
  if (r > g + 14 && g > b) return { ch: 'skin', t: Math.min(1, lum * 1.3) };
  return { ch: 'feather', t: Math.min(1, lum * 1.45) };
}

export interface AnalyzedSpriteSheet {
  width: number;
  height: number;
  sourceData: Uint8ClampedArray;
  channelMap: Uint8Array;
  lumMap: Float32Array;
  /** Sprite component ID per pixel (-1 if transparent or detached tiny spark) */
  compMap: Int16Array;
  /** True if pixel is part of a sprite's headdress region */
  headdressMask: Uint8Array;
  /** Per-pixel local headdress coordinates (u, v) in [-1.5..1.5] when headdressMask=1 */
  localU: Float32Array;
  localV: Float32Array;
  /** True if transparent pixel is >= 2px away from any OTHER sprite component */
  safeExpandOwner: Int16Array;
  sprites: SpriteBounds[];
}

/**
 * Analyzes BlueShaman_981c3fb4.png once into material channels, connected sprite frames,
 * local polar headdress coordinates (orientation-aware!), and collision-free expansion zones.
 */
export function analyzeSpriteSheet(imageData: ImageData): AnalyzedSpriteSheet {
  const { width, height, data } = imageData;
  const total = width * height;

  const channelMap = new Uint8Array(total);
  const lumMap = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const a = data[o + 3];
    if (a < 128) {
      channelMap[i] = 0;
      lumMap[i] = 0;
      continue;
    }
    const hex = rgbToHex(data[o], data[o + 1], data[o + 2]);
    const exact = EXACT_PALETTE_MAP[hex] ?? classifyFallback(data[o], data[o + 1], data[o + 2]);
    channelMap[i] = CHANNEL_TO_CODE[exact.ch];
    lumMap[i] = exact.t;
  }

  // 1. Connected components (8-connected) for all opaque pixels
  const compMap = new Int16Array(total).fill(-1);
  const rawComps: Array<{
    id: number;
    pixels: number[];
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    featherCount: number;
    sageCount: number;
    garmentCount: number;
    skinCount: number;
    magicCount: number;
  }> = [];

  const stack = new Int32Array(total);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (channelMap[idx] === 0 || compMap[idx] !== -1) continue;

      const id = rawComps.length;
      let sp = 0;
      stack[sp++] = idx;
      compMap[idx] = id;

      const pixels: number[] = [];
      let x0 = x;
      let x1 = x;
      let y0 = y;
      let y1 = y;
      let featherCount = 0;
      let sageCount = 0;
      let garmentCount = 0;
      let skinCount = 0;
      let magicCount = 0;

      while (sp > 0) {
        const cur = stack[--sp];
        pixels.push(cur);
        const cx = cur % width;
        const cy = (cur - cx) / width;
        if (cx < x0) x0 = cx;
        if (cx > x1) x1 = cx;
        if (cy < y0) y0 = cy;
        if (cy > y1) y1 = cy;

        const ch = channelMap[cur];
        if (ch === 1) featherCount++;
        else if (ch === 2) sageCount++;
        else if (ch === 3) garmentCount++;
        else if (ch === 5) skinCount++;
        else if (ch === 7) magicCount++;

        for (let dy = -1; dy <= 1; dy++) {
          const ny = cy + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx;
            if (nx < 0 || nx >= width) continue;
            const nIdx = ny * width + nx;
            if (channelMap[nIdx] !== 0 && compMap[nIdx] === -1) {
              compMap[nIdx] = id;
              stack[sp++] = nIdx;
            }
          }
        }
      }

      rawComps.push({
        id,
        pixels,
        x0,
        y0,
        x1,
        y1,
        featherCount,
        sageCount,
        garmentCount,
        skinCount,
        magicCount,
      });
    }
  }

  // Filter to real sprites (>= 60px area)
  const sprites: SpriteBounds[] = [];
  const headdressMask = new Uint8Array(total);
  const localU = new Float32Array(total);
  const localV = new Float32Array(total);

  // Build map from rawComp id -> sprite index
  const compToSprite = new Int16Array(rawComps.length).fill(-1);

  for (const c of rawComps) {
    if (c.pixels.length < 60) continue;
    const spriteIdx = sprites.length;
    compToSprite[c.id] = spriteIdx;

    const sw = c.x1 - c.x0 + 1;
    const sh = c.y1 - c.y0 + 1;
    const isPhaseGhost = c.featherCount + c.sageCount < 15 && c.magicCount > c.pixels.length * 0.7;

    // Identify headdress pixels & body anchor to determine exact local head orientation!
    const headPixels: number[] = [];
    let hxSum = 0;
    let hySum = 0;
    let bxSum = 0;
    let bySum = 0;
    let bCount = 0;

    if (!isPhaseGhost) {
      for (const p of c.pixels) {
        const px = p % width;
        const py = (p - px) / width;
        const ch = channelMap[p];
        if (ch === 1 || ch === 2) {
          // Feather or sage-headdress pixel
          headPixels.push(p);
          hxSum += px;
          hySum += py;
        } else if (ch === 3 || ch === 5) {
          bxSum += px;
          bySum += py;
          bCount++;
        }
      }
    } else {
      // Phase teleport ghost silhouette: top 45% of sprite bounding box is the rounded headdress dome
      const splitY = c.y0 + sh * 0.45;
      for (const p of c.pixels) {
        const px = p % width;
        const py = (p - px) / width;
        if (py <= splitY) {
          headPixels.push(p);
          hxSum += px;
          hySum += py;
        } else {
          bxSum += px;
          bySum += py;
          bCount++;
        }
      }
    }

    const headCenterX = headPixels.length > 0 ? hxSum / headPixels.length : c.x0 + sw * 0.5;
    const headCenterY = headPixels.length > 0 ? hySum / headPixels.length : c.y0 + sh * 0.25;

    let upX = 0;
    let upY = -1;
    if (bCount > 4) {
      const bodyCenterX = bxSum / bCount;
      const bodyCenterY = bySum / bCount;
      const dx = headCenterX - bodyCenterX;
      const dy = headCenterY - bodyCenterY;
      const len = Math.hypot(dx, dy);
      if (len > 2.5) {
        upX = dx / len;
        upY = dy / len;
        // Snap nearly-upright sprites to crisp vertical so pixel symmetry stays super clean
        if (Math.abs(upX) < 0.28 && upY < -0.85) {
          upX = 0;
          upY = -1;
        }
      }
    }

    // Perpendicular right axis
    const rightX = -upY;
    const rightY = upX;

    // Filter out any stray feather/shadow-colored staff/hand pixels far away from headCenter
    const filteredHead: number[] = [];
    const maxHeadDist = Math.min(11.2, Math.max(9.5, Math.min(sw, sh) * 0.46));
    for (const p of headPixels) {
      const px = p % width;
      const py = (p - px) / width;
      if (Math.hypot(px - headCenterX, py - headCenterY) <= maxHeadDist) {
        filteredHead.push(p);
      }
    }

    // Recompute tighter centroid and local bounding radii along (rightDir, upDir)
    let fhx = headCenterX;
    let fhy = headCenterY;
    if (filteredHead.length > 8) {
      let sx = 0;
      let sy = 0;
      for (const p of filteredHead) {
        const px = p % width;
        const py = (p - px) / width;
        sx += px;
        sy += py;
      }
      fhx = sx / filteredHead.length;
      fhy = sy / filteredHead.length;
    }

    let minU = 999;
    let maxU = -999;
    let minV = 999;
    let maxV = -999;
    for (const p of filteredHead) {
      const px = p % width;
      const py = (p - px) / width;
      const dx = px - fhx;
      const dy = py - fhy;
      const u = dx * rightX + dy * rightY;
      const v = dx * upX + dy * upY;
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }

    const headRadiusX = Math.max(4, (maxU - minU) * 0.5);
    const headRadiusY = Math.max(4, (maxV - minV) * 0.5);
    const midU = (minU + maxU) * 0.5;
    const midV = (minV + maxV) * 0.5;
    const trueCenterX = fhx + midU * rightX + midV * upX;
    const trueCenterY = fhy + midU * rightY + midV * upY;

    for (const p of filteredHead) {
      const px = p % width;
      const py = (p - px) / width;
      const dx = px - trueCenterX;
      const dy = py - trueCenterY;
      headdressMask[p] = 1;
      localU[p] = (dx * rightX + dy * rightY) / headRadiusX;
      localV[p] = (dx * upX + dy * upY) / headRadiusY;
    }

    sprites.push({
      id: spriteIdx,
      x: c.x0,
      y: c.y0,
      w: sw,
      h: sh,
      area: c.pixels.length,
      isPhaseGhost,
      headCenterX: trueCenterX,
      headCenterY: trueCenterY,
      headRadiusX,
      headRadiusY,
      upX,
      upY,
      featherCount: c.featherCount + c.sageCount,
      garmentCount: c.garmentCount,
      magicCount: c.magicCount,
    });
  }

  // Remap compMap to sprite index
  for (let i = 0; i < total; i++) {
    const cid = compMap[i];
    compMap[i] = cid >= 0 ? compToSprite[cid] : -1;
  }

  // Build collision-free safe expansion map:
  // A transparent pixel is safe to extend for sprite S if it is within 2px of S's headdress
  // AND has zero pixels belonging to ANY OTHER sprite within a 2px Chebyshev radius.
  const safeExpandOwner = new Int16Array(total).fill(-1);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (channelMap[idx] !== 0) continue;

      let owner = -1;
      let collision = false;

      for (let dy = -2; dy <= 2 && !collision; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const nIdx = ny * width + nx;
          const nComp = compMap[nIdx];
          if (nComp !== -1) {
            if (owner === -1) {
              if (headdressMask[nIdx] === 1) owner = nComp;
              else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) collision = true;
            } else if (owner !== nComp) {
              collision = true;
              break;
            }
          }
        }
      }

      if (!collision && owner !== -1) {
        safeExpandOwner[idx] = owner;
      }
    }
  }

  return {
    width,
    height,
    sourceData: new Uint8ClampedArray(data),
    channelMap,
    lumMap,
    compMap,
    headdressMask,
    localU,
    localV,
    safeExpandOwner,
    sprites,
  };
}

/**
 * Evaluates whether a headdress pixel at local (u, v) should be carved away,
 * kept as base plume, or painted with crest accent (horns, gold ribs, iron bevels, stripes).
 */
function evaluateHeaddressSculpt(
  style: GeneralConfig['headdressStyle'],
  u: number,
  v: number,
  depth: number,
  isWideFront: boolean
): 'carve' | 'keep' | 'accent' {
  if (style === 'original-halo') return 'keep';

  const r = Math.hypot(u, v);
  const absU = Math.abs(u);
  // Angle from crown apex (0 = straight up, +-PI/2 = sides)
  const theta = Math.atan2(u, v);

  if (style === 'sun-crest') {
    // 5 bold radial solar feather-rays around the upper arc (chunky 16-bit pixel proportions)
    if (v > -0.35 && r > 0.58) {
      const freq = isWideFront ? 5 : 4;
      const wave = Math.cos(theta * freq); // +1 at ray tip, -1 in notch valley
      const maxR = 1.03 - depth * 0.24 * ((1 - wave) * 0.5);
      if (r > maxR) return 'carve';
      // Gold sunlight ridge right along the center of each ray
      if (wave > 0.55 && r > 0.62) return 'accent';
    }
    return 'keep';
  }

  if (style === 'twin-horns') {
    // Dramatic central crescent valley splitting the crown into sweeping curved twin horns
    const valleyWidth = isWideFront ? 0.36 : 0.26;
    const valleyFloor = 0.24 + (1 - depth) * 0.32;
    const crescentCurve = valleyFloor + (absU / valleyWidth) * (absU / valleyWidth) * 0.52;
    if (absU < valleyWidth && v > crescentCurve) {
      return 'carve';
    }
    // Slight outer cheek taper below the horns so the twin horns sweep upward cleanly
    if (absU > 0.74 && v < 0.04 && r > 0.92 - depth * 0.12) {
      return 'carve';
    }
    // Carved bone-ivory tips on the upper horn sweeps
    if (absU > 0.34 && v > 0.28 && r > 0.56) {
      return 'accent';
    }
    return 'keep';
  }

  if (style === 'iron-spires') {
    // Forged angular obsidian battle-crown (tall center + twin mid spires + cheek wings)
    if (v > -0.3 && r > 0.56) {
      const spireCount = isWideFront ? 4 : 3;
      const phase = ((theta / Math.PI) * spireCount + 0.5) % 1;
      const tri = 1 - Math.abs(((phase + 1) % 1) * 2 - 1);
      const centerBoost = absU < 0.22 ? 0.08 : 0;
      const maxR = 1.0 + centerBoost - depth * 0.34 * (1 - tri);
      if (r > maxR) return 'carve';
      if (tri > 0.68 && r > 0.58) return 'accent';
    }
    return 'keep';
  }

  if (style === 'pharaoh-step') {
    // Stepped angular crystalline temple-crown with raised central finial & banded wings
    if (v > -0.4) {
      let tierMaxV = 0.44;
      if (absU < 0.28) tierMaxV = 1.05;
      else if (absU < 0.66) tierMaxV = 0.8 - depth * 0.14;
      else tierMaxV = 0.48 - depth * 0.14;

      if (v > tierMaxV) return 'carve';
      if (absU > 0.9 && v > 0.16) return 'carve';
      const band = Math.floor((v + 1.2) * 5.2) % 2 === 0;
      if (band && r > 0.44) return 'accent';
    }
    return 'keep';
  }

  if (style === 'split-plume') {
    // Sharp V-cleft splitting into twin swept valkyrie battle-wings
    if (v > -0.1) {
      const cleftLimit = 0.14 + (v + 0.1) * (0.26 * depth);
      if (absU < cleftLimit && v > 0.08) return 'carve';
      if (absU > 0.66 && v > 0.18) return 'accent';
    }
    return 'keep';
  }

  if (style === 'winged-helm') {
    // Sleek Domed Norse War-Helm with Low-Swept Silver Temple Fins (smooth round steel dome — zero horn spikes!)
    const domeHeight = 0.94 - depth * 0.08;
    if (absU < 0.62) {
      const skullCap = domeHeight - (absU / 0.62) * (absU / 0.62) * 0.34;
      if (v > skullCap) return 'carve';
      return 'keep';
    }
    // Carve away high top corners above the dome so it never reads like vertical horns!
    const finTop = 0.44 - Math.max(0, absU - 0.62) * 0.32;
    const finBottom = -0.14 + Math.max(0, absU - 0.64) * 0.28;
    if (v > finTop) {
      return 'carve';
    }
    if (absU > 0.72 && v < finBottom) {
      return 'carve';
    }
    // Sleek horizontal silver temple-wings hugging the sides of the rounded steel dome
    if (absU >= 0.58 && v >= -0.08 && v <= finTop) {
      return 'accent';
    }
    return 'keep';
  }

  if (style === 'loki-horns') {
    // Clean, iconic 16-bit Loki Swept Golden Horned Crown:
    // Sleek antique-gold brow circlet with bold, symmetrical curved golden horns sweeping gracefully upward!
    const crownCap = 0.46 - depth * 0.08;
    if (absU < 0.44) {
      if (v > crownCap + (absU / 0.44) * (absU / 0.44) * 0.2) {
        return 'carve';
      }
      if (v > 0.1 && v <= crownCap + 0.14) {
        return 'accent';
      }
      return 'keep';
    }
    // Bold, forgiving curved golden horns so both left & right horns read symmetrically on every pose
    if (v >= -0.02) {
      const hornCenterU = 0.64 + Math.sin(Math.min(1, v) * Math.PI * 0.8) * 0.16;
      const hornHalfThick = Math.max(0.2, 0.3 - v * 0.1);
      if (Math.abs(absU - hornCenterU) > hornHalfThick) {
        return 'carve';
      }
      return 'accent';
    }
    // Trim only the wide outermost tribal fan below the horns so sleek black side-locks stay cleanly intact!
    if (absU > 0.72 && v < -0.02) {
      return 'carve';
    }
    return 'keep';
  }

  if (style === 'jotunn-crown') {
    // Faceted Crystalline Glacier Spire / Ice Cathedral Tiara (tall jagged central monolith — zero side horns!)
    if (v > -0.12) {
      // Steep faceted glacier pyramid peaking high in the center and stepping smoothly down the sides
      let maxV = 0.24;
      if (absU < 0.28) {
        maxV = 1.04 - (absU / 0.28) * 0.28;
      } else if (absU < 0.56) {
        maxV = 0.72 - ((absU - 0.28) / 0.28) * 0.34;
      } else if (absU < 0.82) {
        maxV = 0.36 - ((absU - 0.56) / 0.26) * 0.28;
      } else {
        maxV = 0.06;
      }
      if (v > maxV) return 'carve';
      // Gleaming crystalline vertical ice facets along central spire and inner steps
      if ((absU < 0.3 && v > 0.2) || (absU < 0.58 && v > maxV - 0.22)) {
        return 'accent';
      }
      return 'keep';
    }
    // Trim wide outer cheeks cleanly so snow-white hair locks frame the face
    if (absU > 0.72 && v < -0.12) {
      return 'carve';
    }
    return 'keep';
  }

  if (style === 'odin-helm') {
    // Iconic Odin Wide-Brimmed Allfather Wanderer's Hat / Crown-Hood (wide brim + tall pointed peak — zero horns!)
    // Broad sweeping horizontal brim across brow level
    if (v >= -0.14 && v <= 0.26) {
      if (absU > 0.96) return 'carve';
      // Gleaming burnished gold crown band wrapping the upper brim seam
      if (v >= 0.14 && absU < 0.62) return 'accent';
      return 'keep';
    }
    // Tall regal pointed conical peak rising smoothly from the center of the brim
    if (v > 0.26) {
      const peakHalfW = Math.max(0.08, 0.56 - (v - 0.26) * (0.64 + depth * 0.08));
      if (absU > peakHalfW) return 'carve';
      // Gold band at cone base + radiant gold finial near apex
      if (v < 0.36 || v > 0.78) return 'accent';
      return 'keep';
    }
    // Taper lower hair smoothly below the hat brim so Odin's silver locks frame his face instead of boxy white pillars
    if (v < -0.14) {
      const lowerHairHalfW = Math.max(0.36, 0.62 + (v + 0.14) * 0.38);
      if (absU > lowerHairHalfW || (v < -0.68 && absU > 0.42)) {
        return 'carve';
      }
    }
    return 'keep';
  }

  if (style === 'lotus-crown') {
    // Sculpted 3-Petal Blooming Ivory Lotus Feather Crown (graceful organic tri-lobe blossom — zero horns!)
    if (v > -0.22) {
      let petalEdge = 0.72;
      if (absU < 0.38) {
        // Tall lush rounded central lotus petal
        const t = absU / 0.38;
        petalEdge = 1.02 - t * t * (0.34 + depth * 0.1);
      } else if (absU < 0.52) {
        // Soft sculpted petal cleft between central and outer petals
        const mid = (absU - 0.45) / 0.07;
        petalEdge = 0.56 + mid * mid * 0.14;
      } else {
        // Broad rounded blooming side feather-petals curving softly outward and down
        const t = (absU - 0.72) / 0.32;
        petalEdge = 0.78 - t * t * 0.48;
      }
      if (v > petalEdge) return 'carve';
      if (v > petalEdge - 0.18 && r > 0.52) return 'accent';
      return 'keep';
    }
    return 'keep';
  }

  if (style === 'halo-ring') {
    // Floating Celestial Sun-Disk Aureole (sleek head-cap surrounded by a carved open ring hovering cleanly overhead!)
    if (v > 0.04) {
      // Sleek inner skullcap
      if (r <= 0.52) return 'keep';
      // Crisp carved open void separating the head from the floating outer aureole ring
      const gapInner = 0.52;
      const gapOuter = 0.72 + (1 - depth) * 0.04;
      if (r > gapInner && r < gapOuter && v > 0.14) {
        return 'carve';
      }
      // Floating luminous outer celestial ring
      if (r >= gapOuter && r <= 1.04) {
        return 'accent';
      }
      if (r > 1.04) return 'carve';
    }
    // Trim excess lower cheek puff so the floating ring stays the focal silhouette
    if (absU > 0.76 && v < 0.04) {
      return 'carve';
    }
    return 'keep';
  }

  if (style === 'tribal-totem') {
    // Flat-Topped Carved Aztec/Mayan Ceremonial War-Bonnet (bold square architectural crown — zero horns!)
    if (v > -0.26) {
      const flatTop = 0.86 - depth * 0.06;
      const sideEdge = isWideFront ? 0.88 : 0.82;
      if (v > flatTop || absU > sideEdge) return 'carve';
      // Subtle rhythmic carved ceremonial notches along the flat top rim
      const inNotch =
        v > flatTop - 0.18 &&
        ((absU > 0.2 && absU < 0.32) || (absU > 0.56 && absU < 0.68));
      if (inNotch) return 'carve';
      // Horizontal inlaid ceremonial bone/gold bar across upper tier + vertical side tassels
      if ((v >= 0.48 && v <= 0.68 && absU < sideEdge - 0.06) || (v > flatTop - 0.16 && !inNotch)) {
        return 'accent';
      }
      return 'keep';
    }
    // Trim bottom corners cleanly into hanging beaded cheek tassels
    if (absU > 0.78 && v <= -0.26) return 'carve';
    return 'keep';
  }

  if (style === 'imperial-plume') {
    // Sleek Gothic Praetorian War-Helm with a sharp tapered blade-crest (zero boxy flat-topped block!)
    const domeTop = 0.56 - (absU / 0.72) * (absU / 0.72) * 0.34;
    if (v > domeTop) {
      // Narrow tapered central Praetorian ridge-crest peaking cleanly to a spear point
      const crestT = Math.max(0, (v - 0.42) / 0.64);
      const crestHalfW = Math.max(0.05, 0.26 * (1 - crestT * 0.82));
      if (absU <= crestHalfW && v <= 1.04) {
        // Accent along the swept central plume spine; forged dark iron along its base bevel
        return absU <= Math.max(0.08, crestHalfW - 0.05) && v >= 0.5 ? 'accent' : 'keep';
      }
      // Subtle swept gothic temple fins flanking the crown dome
      if (absU >= 0.38 && absU <= 0.62 && v <= domeTop + 0.16 && v >= 0.32) {
        return absU >= 0.48 && v > domeTop + 0.04 ? 'accent' : 'keep';
      }
      return 'carve';
    }
    // Close-fitting dark armored war-helm hugging the skull & cheeks
    const helmHalfW = v > 0 ? 0.7 - v * 0.16 : 0.7;
    if (absU > helmHalfW) {
      return 'carve';
    }
    return 'keep';
  }

  if (style === 'hooded-cowl') {
    // Draped Mystic Battle-Hood / Archmage Cowl (smooth organic teardrop hood peaking softly at top center!)
    if (v > -0.24) {
      const cowlHalfW =
        v >= 0.1
          ? Math.max(0.12, 0.78 - Math.pow((v - 0.1) / 0.92, 1.35) * 0.68)
          : 0.78;
      if (absU > cowlHalfW || v > 0.98) return 'carve';
      // Subtle trimmed hood hem framing the cowl edge
      if (absU > cowlHalfW - 0.15 && v > 0.08) return 'accent';
      return 'keep';
    }
    if (absU > 0.76) return 'carve';
    return 'keep';
  }

  return 'keep';
}

/**
 * Generates a complete 475x506 RGBA ImageData sprite sheet for a given GeneralConfig.
 * Runs in ~15-30ms in the browser, preserving 100% pixel-crisp 16-bit style across all 264 frames.
 */
export function renderGeneralSpriteSheet(
  analyzed: AnalyzedSpriteSheet,
  config: GeneralConfig
): ImageData {
  const {
    width,
    height,
    sourceData,
    channelMap,
    lumMap,
    compMap,
    headdressMask,
    localU,
    localV,
    safeExpandOwner,
    sprites,
  } = analyzed;

  const out = new ImageData(width, height);
  const dst = out.data;

  // Original reference returns pristine pixel copy
  if (config.isOriginal) {
    dst.set(sourceData);
    return out;
  }

  const total = width * height;
  const alive = new Uint8Array(total);
  const extendedMask = new Uint8Array(total);
  const accentMask = new Uint8Array(total);
  const mjolnirMask = new Uint8Array(total);
  const lokiGemMask = new Uint8Array(total);
  const jotunnIceMask = new Uint8Array(total);
  const odinGungnirMask = new Uint8Array(total);
  /** 0=none, 1=steel chest/pauldron, 2=muscular arm/thigh, 3=war-boot, 4=battle cape, 5=gold belt */
  const bulkRole = new Uint8Array(total);
  const ownerMap = new Int16Array(compMap);
  const outLum = new Float32Array(total);
  const outChan = new Uint8Array(total);

  // Helper: verifies a candidate (x,y) has zero pixels from any OTHER sprite within 1px
  const isSafeForSprite = (x: number, y: number, spId: number): boolean => {
    if (x < 1 || x >= width - 1 || y < 1 || y >= height - 1) return false;
    for (let oy = -1; oy <= 1; oy++) {
      const ny = y + oy;
      for (let ox = -1; ox <= 1; ox++) {
        const c = compMap[ny * width + (x + ox)];
        if (c !== -1 && c !== spId) return false;
      }
    }
    return true;
  };

  // Pass 1: Base material mapping & headdress sculpting
  for (let i = 0; i < total; i++) {
    const ch = channelMap[i];
    if (ch === 0) continue;

    const sIdx = compMap[i];
    const sprite = sIdx >= 0 ? sprites[sIdx] : null;
    const lum = lumMap[i];

    if (headdressMask[i] === 1 && sprite) {
      const u = localU[i];
      const v = localV[i];
      const isWideFront = sprite.headRadiusX >= 7;

      const isOuter =
        ch === 1 ||
        sprite.isPhaseGhost ||
        config.headdressStyle === 'winged-helm' ||
        config.headdressStyle === 'loki-horns' ||
        config.headdressStyle === 'jotunn-crown' ||
        config.headdressStyle === 'odin-helm' ||
        config.headdressStyle === 'lotus-crown' ||
        config.headdressStyle === 'halo-ring' ||
        config.headdressStyle === 'tribal-totem' ||
        config.headdressStyle === 'imperial-plume' ||
        config.headdressStyle === 'hooded-cowl' ||
        Math.hypot(u, v) > 0.54;
      if (isOuter && Math.hypot(u, v) > 0.34) {
        const decision = evaluateHeaddressSculpt(
          config.headdressStyle,
          u,
          v,
          config.sculptDepth,
          isWideFront
        );
        if (decision === 'carve') {
          // If carving lower headdress feathers exposes an outstretched arm/shoulder behind the hair,
          // fill seamlessly with shaded skin instead of severing the arm with a transparent gap!
          if (!sprite.isPhaseGhost && v < -0.05) {
            const px = i % width;
            const py = (i - px) / width;
            let hasLeftSkin = false;
            let hasRightSkin = false;
            for (let dx = 1; dx <= 3; dx++) {
              if (px - dx >= 0) {
                const li = py * width + (px - dx);
                if (compMap[li] === sIdx && headdressMask[li] === 0 && (channelMap[li] === 5 || channelMap[li] === 3)) {
                  hasLeftSkin = true;
                }
              }
              if (px + dx < width) {
                const ri = py * width + (px + dx);
                if (compMap[ri] === sIdx && headdressMask[ri] === 0 && (channelMap[ri] === 5 || channelMap[ri] === 3)) {
                  hasRightSkin = true;
                }
              }
            }
            if (hasLeftSkin && hasRightSkin) {
              alive[i] = 1;
              outChan[i] = 5;
              outLum[i] = Math.max(0.32, Math.min(0.68, lum * 0.85));
              continue;
            }
          }
          continue;
        }
        if (decision === 'accent' && config.accentTips && !sprite.isPhaseGhost) {
          accentMask[i] = 1;
        }
      }
    }

    alive[i] = 1;
    outChan[i] = ch;
    outLum[i] = lum;
  }

  // Pass 2: Safe 1px outward horn tips / central finial / winged helm tips (strictly collision-free!)
  if (config.allowTipExtensions && config.headdressStyle !== 'original-halo') {
    const baseAlive = new Uint8Array(alive);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (baseAlive[idx] === 1) continue;
        const owner = safeExpandOwner[idx];
        if (owner < 0) continue;

        const sp = sprites[owner];
        if (!sp || sp.headRadiusX < 5) continue;

        const rightX = -sp.upY;
        const rightY = sp.upX;
        const dx = x - sp.headCenterX;
        const dy = y - sp.headCenterY;
        const u = (dx * rightX + dy * rightY) / sp.headRadiusX;
        const v = (dx * sp.upX + dy * sp.upY) / sp.headRadiusY;
        const absU = Math.abs(u);
        const r = Math.hypot(u, v);

        let adjCount = 0;
        const dirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
        for (const [ox, oy] of dirs) {
          const nx = x + ox;
          const ny = y + oy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const nIdx = ny * width + nx;
            if (baseAlive[nIdx] === 1 && compMap[nIdx] === owner && headdressMask[nIdx] === 1) {
              adjCount++;
            }
          }
        }
        if (adjCount === 0) continue;

        let grow = false;
        let isTipAccent = false;

        if (config.headdressStyle === 'loki-horns') {
          if (absU > 0.48 && absU < 0.94 && v > 0.56 && v < 1.24 && r < 1.34) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'jotunn-crown') {
          // Tall central crystalline glacier spire apex (zero side horns!)
          if (absU < 0.22 && v > 0.78 && v < 1.24) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'odin-helm') {
          // Tall central pointed Wanderer's hat peak + slight horizontal brim flare
          if (
            (absU < 0.18 && v > 0.74 && v < 1.22) ||
            (absU > 0.88 && absU < 1.12 && v > -0.04 && v < 0.22)
          ) {
            grow = true;
            isTipAccent = absU < 0.18;
          }
        } else if (config.headdressStyle === 'winged-helm') {
          // Smooth domed top ridge + subtle low horizontal temple wing-tips (zero upward horns!)
          if (
            (absU < 0.28 && v > 0.8 && v < 1.08) ||
            (absU > 0.86 && absU < 1.08 && v > 0.08 && v < 0.42)
          ) {
            grow = true;
            isTipAccent = absU > 0.86;
          }
        } else if (config.headdressStyle === 'lotus-crown') {
          // Tall lush rounded central lotus petal peak
          if (absU < 0.28 && v > 0.84 && v < 1.18) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'halo-ring') {
          // Subtle radiant sun-ray points around the outer floating celestial aureole
          const theta = Math.atan2(u, v);
          const rayWave = Math.cos(theta * 6);
          if (rayWave > 0.76 && v > 0.16 && r >= 0.94 && r < 1.2) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'tribal-totem') {
          // Crisp flat-topped ceremonial feather finials along the square crown table
          if (absU < 0.84 && v > 0.78 && v < 1.04 && !(absU > 0.2 && absU < 0.32) && !(absU > 0.56 && absU < 0.68)) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'imperial-plume') {
          // Sharp 1px tapered Praetorian ridge-crest spear tip (never a flat wide block!)
          if (absU < 0.13 && v > 0.88 && v < 1.14) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'hooded-cowl') {
          // Soft peaked cowl tip at top center
          if (absU < 0.18 && v > 0.82 && v < 1.14) {
            grow = true;
            isTipAccent = false;
          }
        } else if (config.headdressStyle === 'twin-horns') {
          if (absU > 0.42 && absU < 0.88 && v > 0.76 && v < 1.2 && r < 1.28) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'pharaoh-step') {
          if (absU < 0.28 && v > 0.86 && v < 1.22) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'iron-spires') {
          if (
            (absU < 0.16 && v > 0.86 && v < 1.22) ||
            (absU > 0.48 && absU < 0.72 && v > 0.68 && v < 1.18)
          ) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'sun-crest') {
          const theta = Math.atan2(u, v);
          const wave = Math.cos(theta * 5);
          if (wave > 0.78 && v > 0.32 && r < 1.18) {
            grow = true;
            isTipAccent = true;
          }
        } else if (config.headdressStyle === 'split-plume') {
          if (absU > 0.36 && absU < 0.78 && v > 0.74 && v < 1.18) {
            grow = true;
            isTipAccent = true;
          }
        }

        if (grow) {
          alive[idx] = 1;
          extendedMask[idx] = 1;
          ownerMap[idx] = owner;
          outChan[idx] = sp.isPhaseGhost ? 7 : 1;
          outLum[idx] = config.headdressStyle === 'imperial-plume' ? 0.74 : 0.9;
          if (isTipAccent && config.accentTips && !sp.isPhaseGhost) {
            accentMask[idx] = 1;
          }
        }
      }
    }
  }

  // Pass 2B (Thor, Loki, Jötunn & Odin Weapon Tip Forging):
  // - Thor: chunky beveled 4x3 Uru-steel Mjölnir hammerhead on outer weapon tip
  // - Loki: golden curved scepter prongs cradling a glowing emerald-cyan arcane stone
  // - Jötunn: crystalline glacial frost-axe / ice spearhead gleaming with arctic frost
  // - Odin: gleaming golden Gungnir spearhead with twin winged crossbar lugs
  if (
    config.specialTemplate === 'thor' ||
    config.specialTemplate === 'loki' ||
    config.specialTemplate === 'jotunn' ||
    config.specialTemplate === 'odin'
  ) {
    const baseAlive = new Uint8Array(alive);
    for (const sp of sprites) {
      if (sp.isPhaseGhost) continue;
      const cx = sp.x + sp.w * 0.5;
      const cy = sp.y + sp.h * 0.52;
      let tipX = -1;
      let tipY = -1;
      let bestDist = 0;

      for (let py = sp.y; py < sp.y + sp.h; py++) {
        for (let px = sp.x; px < sp.x + sp.w; px++) {
          const idx = py * width + px;
          if (compMap[idx] === sp.id && channelMap[idx] === 6 && headdressMask[idx] === 0) {
            const d = Math.hypot(px - cx, py - cy);
            const headD = Math.hypot(px - sp.headCenterX, py - sp.headCenterY);
            if (d > bestDist && headD > 5) {
              bestDist = d;
              tipX = px;
              tipY = py;
            }
          }
        }
      }

      if (tipX >= 0 && bestDist > 7) {
        const isThorWeapon: boolean = config.specialTemplate === 'thor';
        const isTallSpear: boolean =
          config.specialTemplate === 'jotunn' || config.specialTemplate === 'odin';
        const dxMin: number = isThorWeapon ? -2 : -1;
        const dxMax: number = 1;
        const dyMin: number = isTallSpear ? -2 : -1;
        for (let dy = dyMin; dy <= 1; dy++) {
          for (let dx: number = dxMin; dx <= dxMax; dx++) {
            const nx: number = tipX + dx;
            const ny: number = tipY + dy;
            if (!isSafeForSprite(nx, ny, sp.id)) continue;
            const nIdx = ny * width + nx;
            const existingCh = channelMap[nIdx];
            const canWrite =
              baseAlive[nIdx] === 0 ||
              existingCh === 6 ||
              (existingCh === 7 && Math.abs(dx) + Math.abs(dy) <= 1);
            if (!canWrite) continue;

            if (config.specialTemplate === 'thor') {
              alive[nIdx] = 1;
              ownerMap[nIdx] = sp.id;
              mjolnirMask[nIdx] = 1;
              outChan[nIdx] = 6;
              // Crisp 16-bit beveled Uru hammerhead: bright top-left ridge, mid face, dark lower-right edge
              outLum[nIdx] =
                dy === -1 ? (dx <= 0 ? 0.96 : 0.78) : dy === 1 ? (dx === 1 ? 0.22 : 0.38) : dx <= -1 ? 0.84 : 0.62;
            } else if (config.specialTemplate === 'loki') {
              if (Math.abs(dx) + Math.abs(dy) <= 1) {
                alive[nIdx] = 1;
                ownerMap[nIdx] = sp.id;
                if (dx === 0 && dy === 0) {
                  lokiGemMask[nIdx] = 1;
                  outChan[nIdx] = 7;
                  outLum[nIdx] = 0.96;
                } else {
                  outChan[nIdx] = 4;
                  outLum[nIdx] = dy < 0 ? 0.9 : 0.68;
                }
              }
            } else if (config.specialTemplate === 'jotunn') {
              // Faceted crystalline glacial frost-spear / ice-axe head
              const inIceBlade =
                (dy === -2 && dx === 0) ||
                (dy === -1 && Math.abs(dx) <= 1) ||
                (dy === 0 && Math.abs(dx) <= 1) ||
                (dy === 1 && dx === 0);
              if (inIceBlade) {
                alive[nIdx] = 1;
                ownerMap[nIdx] = sp.id;
                jotunnIceMask[nIdx] = 1;
                outChan[nIdx] = 6;
                outLum[nIdx] =
                  dy === -2
                    ? 0.98
                    : dy === -1
                      ? dx <= 0
                        ? 0.94
                        : 0.74
                      : dy === 0
                        ? dx === -1
                          ? 0.86
                          : dx === 0
                            ? 0.68
                            : 0.44
                        : 0.34;
              }
            } else if (config.specialTemplate === 'odin') {
              // Gleaming gilded Gungnir spearhead with tapered point & twin crossbar wings
              const inSpearHead =
                (dy === -2 && dx === 0) ||
                (dy === -1 && Math.abs(dx) <= 1) ||
                (dy === 0 && Math.abs(dx) <= 1) ||
                (dy === 1 && dx === 0);
              if (inSpearHead) {
                alive[nIdx] = 1;
                ownerMap[nIdx] = sp.id;
                odinGungnirMask[nIdx] = 1;
                outChan[nIdx] = 6;
                outLum[nIdx] =
                  dy === -2
                    ? 0.98
                    : dy === -1
                      ? dx === 0
                        ? 0.94
                        : 0.72
                      : dy === 0
                        ? dx === 0
                          ? 0.86
                          : 0.54
                        : 0.36;
              }
            }
          }
        }
      }
    }
  }

  // Pass 2C: Heroic Armor Classification & Optional Physique Bulk-Up / Billowing Cape
  const bulk = Math.max(0, Math.min(1, config.bodyBulk ?? 0));
  const capeOn = Boolean(config.capeEnabled);
  const hasSpecialArmor =
    config.specialTemplate === 'thor' ||
    config.specialTemplate === 'loki' ||
    config.specialTemplate === 'jotunn' ||
    config.specialTemplate === 'odin';

  if (bulk > 0.05 || capeOn || hasSpecialArmor) {
    const bodyBase = new Uint8Array(alive);

    for (const sp of sprites) {
      // Only armor/bulk upright/combat sprites with substantial height (skip tiny fallen fragments)
      if (sp.h < 18) continue;

      // Compute true torso centerline from garment + skin pixels (more accurate than bbox center when holding a wide staff!)
      let bodySumX = 0;
      let bodyCnt = 0;
      for (let py = sp.y; py < sp.y + sp.h; py++) {
        for (let px = sp.x; px < sp.x + sp.w; px++) {
          const idx = py * width + px;
          if (compMap[idx] === sp.id && headdressMask[idx] === 0) {
            const c = channelMap[idx];
            if (c === 3 || (c === 5 && py > sp.y + sp.h * 0.35)) {
              bodySumX += px;
              bodyCnt++;
            }
          }
        }
      }
      const torsoCenterX = bodyCnt > 6 ? bodySumX / bodyCnt : sp.headCenterX;
      const isGhost = sp.isPhaseGhost;

      // 1. Classify existing interior body pixels cleanly; only expand silhouette outward when bulk > 0.05
      if (bulk > 0.05 || hasSpecialArmor) {
        const horizReach = 1;
        const padX = bulk > 0.05 ? 2 : 0;

        for (let py = Math.max(1, sp.y + Math.floor(sp.h * 0.3)); py < Math.min(height - 1, sp.y + sp.h); py++) {
          const relY = (py - sp.y) / sp.h;
          const isShoulderBand = relY >= 0.32 && relY <= 0.44;
          const isChestBand = relY > 0.44 && relY <= 0.59;
          const isBeltBand = relY > 0.59 && relY <= 0.66;
          const isBootBand = relY >= 0.8;

          for (let px = Math.max(1, sp.x - padX); px < Math.min(width - 1, sp.x + sp.w + padX); px++) {
            const idx = py * width + px;
            const distFromTorso = Math.abs(px - torsoCenterX);

            // Classify existing interior body pixels cleanly without adding width when bulk === 0
            if (bodyBase[idx] === 1 && compMap[idx] === sp.id && headdressMask[idx] === 0) {
              const c = outChan[idx];
              if (!isGhost && (bulk >= 0.45 || hasSpecialArmor) && (c === 3 || c === 4 || c === 5)) {
                const tightSlim = bulk <= 0.05;
                if (
                  isShoulderBand &&
                  (tightSlim
                    ? c === 3 && distFromTorso <= 3.8
                    : distFromTorso <= 5.2 && (c === 3 || distFromTorso <= 3.6))
                ) {
                  bulkRole[idx] = 1; // Sculpted shoulder armor & upper cuirass
                } else if (
                  isChestBand &&
                  (tightSlim
                    ? c === 3 && distFromTorso <= 3.4
                    : distFromTorso <= 3.7 && (c === 3 || distFromTorso <= 3.1))
                ) {
                  bulkRole[idx] = 1; // Sleek forged breastplate
                } else if (isBeltBand && distFromTorso <= 3.4 && (c === 3 || c === 4)) {
                  bulkRole[idx] = 5; // Crisp 2px antique gold war-belt
                } else if (isBootBand && (c === 5 || c === 4)) {
                  bulkRole[idx] = 3; // Clean armored Norse boots with gold cuff
                }
              }
              continue;
            }

            // Skip all outward silhouette padding when bulk <= 0.05 (keeps 1:1 exact Blue Shaman size!)
            if (bulk <= 0.05) continue;

            if (alive[idx] === 1 || headdressMask[idx] === 1) continue;
            if (!isSafeForSprite(px, py, sp.id)) continue;

            let nearestBodyDist = 99;
            let nearestBodyChan = 0;
            let nearestBodyLum = 0.5;
            let aboveBody = false;

            for (let dx = -horizReach; dx <= horizReach; dx++) {
              if (dx === 0) continue;
              const nx = px + dx;
              if (nx < 0 || nx >= width) continue;
              const nIdx = py * width + nx;
              if (bodyBase[nIdx] === 1 && compMap[nIdx] === sp.id && headdressMask[nIdx] === 0) {
                const nc = channelMap[nIdx];
                if (nc === 3 || nc === 4 || nc === 5 || (isGhost && nc === 7)) {
                  nearestBodyDist = 1;
                  nearestBodyChan = nc;
                  nearestBodyLum = lumMap[nIdx];
                  break;
                }
              }
            }

            // Fill 1px arm-socket/underarm gaps cleanly on outstretched casting arms
            if (bulk >= 0.45 && (isShoulderBand || isChestBand) && py > 1) {
              const upIdx = (py - 1) * width + px;
              if (bodyBase[upIdx] === 1 && compMap[upIdx] === sp.id && headdressMask[upIdx] === 0) {
                const uc = channelMap[upIdx];
                if (uc === 5 || uc === 4) {
                  aboveBody = true;
                  if (nearestBodyDist > 1) {
                    nearestBodyDist = 1;
                    nearestBodyChan = uc;
                    nearestBodyLum = Math.max(0.24, lumMap[upIdx] * 0.72);
                  }
                }
              }
            }

            if (nearestBodyDist > horizReach) continue;

            // Smooth V-taper outward expansion: broad shoulders (+1px) -> athletic chest (+1px) -> tapered waist
            if (isShoulderBand && distFromTorso <= 6.2) {
              alive[idx] = 1;
              ownerMap[idx] = sp.id;
              const isArmSide = nearestBodyChan === 5 && distFromTorso > 4.2;
              outChan[idx] = isGhost ? 7 : isArmSide ? 5 : 3;
              bulkRole[idx] = isGhost ? 0 : isArmSide ? 2 : 1;
              outLum[idx] = Math.max(0.28, Math.min(0.76, nearestBodyLum * 0.8));
            } else if (isChestBand && distFromTorso <= 4.1 && (nearestBodyChan === 3 || aboveBody)) {
              alive[idx] = 1;
              ownerMap[idx] = sp.id;
              outChan[idx] = isGhost ? 7 : aboveBody && distFromTorso > 3.6 ? nearestBodyChan : 3;
              bulkRole[idx] = isGhost ? 0 : aboveBody && distFromTorso > 3.6 ? 2 : 1;
              outLum[idx] = Math.max(0.24, Math.min(0.74, nearestBodyLum * 0.76));
            } else if (isChestBand && aboveBody && distFromTorso > 4.1) {
              // Clean muscular underside on raised casting arms
              alive[idx] = 1;
              ownerMap[idx] = sp.id;
              outChan[idx] = isGhost ? 7 : nearestBodyChan;
              bulkRole[idx] = isGhost ? 0 : 2;
              outLum[idx] = Math.max(0.26, nearestBodyLum * 0.76);
            }
          }
        }
      }

      // 2. Sculpted, Tapered 16-Bit Battle Cape (organic shoulder drape with visible crimson folds — zero boxy curtain!)
      if (capeOn && !isGhost) {
        const afterBulk = new Uint8Array(alive);

        for (
          let py = Math.max(1, sp.y + Math.floor(sp.h * 0.39));
          py < Math.min(height - 1, sp.y + Math.floor(sp.h * 0.84));
          py++
        ) {
          const relY = (py - sp.y) / sp.h;
          // Graceful warrior cloak contour: broad near shoulders, gently billowing at mid-back, tapering cleanly before ankles
          const t = (relY - 0.39) / 0.45;
          const arch = Math.sin(t * Math.PI);
          const maxCapeHalfW = (bulk >= 0.5 ? 4.8 : 4.2) + arch * 1.1;

          for (
            let px = Math.max(1, Math.floor(torsoCenterX - maxCapeHalfW));
            px <= Math.min(width - 2, Math.ceil(torsoCenterX + maxCapeHalfW));
            px++
          ) {
            const idx = py * width + px;
            if (alive[idx] === 1 || headdressMask[idx] === 1) continue;
            if (!isSafeForSprite(px, py, sp.id)) continue;

            const distFromCenter = Math.abs(px - torsoCenterX);
            if (distFromCenter > maxCapeHalfW) continue;

            // Only anchor tightly behind torso/upper thighs (1px outward from body, never creating boxy wings below arms)
            let anchored = false;
            for (let dx = -1; dx <= 1; dx++) {
              const nx = px + dx;
              if (nx >= 0 && nx < width && afterBulk[py * width + nx] === 1 && ownerMap[py * width + nx] === sp.id) {
                const nc = outChan[py * width + nx];
                if (nc === 3 || nc === 4 || (nc === 5 && distFromCenter <= maxCapeHalfW - 0.3)) {
                  anchored = true;
                  break;
                }
              }
            }
            if (!anchored) continue;

            alive[idx] = 1;
            ownerMap[idx] = sp.id;
            bulkRole[idx] = 4; // Sculpted battle cape
            outChan[idx] = 3;
            // Crisp 16-bit crimson fold shading: dark 1px outer hem, rich mid-crimson body, subtle vertical highlight fold
            const isOuterEdge = distFromCenter >= maxCapeHalfW - 0.9 || relY >= 0.8;
            const foldBoost = Math.abs(Math.round(px - torsoCenterX)) % 2 === 0 ? 0.14 : 0;
            outLum[idx] = isOuterEdge ? 0.24 : Math.min(0.74, 0.44 + foldBoost - t * 0.08);
          }
        }
      }
    }
  }

  // Pass 3: Remove stray 1px orphan pixels left by sculpting or extension
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (alive[idx] === 1 && (headdressMask[idx] === 1 || extendedMask[idx] === 1)) {
        const neighbors =
          alive[idx - 1] + alive[idx + 1] + alive[idx - width] + alive[idx + width];
        if (neighbors === 0) {
          alive[idx] = 0;
        }
      }
    }
  }

  // Clean, cohesive 16-bit Asgardian hammered silver-steel breastplate for Thor (distinct from Jötunn's ice-blue & Odin's gold!)
  const thorDarkArmorRamp: ColorRamp = {
    shadow: '#1A202B',
    dark: '#3D4859',
    mid: '#6B7A91',
    light: '#A2B2C9',
    highlight: '#DEE8F5',
  };
  const thorSteelHighlightRamp: ColorRamp = {
    shadow: '#273449',
    dark: '#526582',
    mid: '#8CA0BD',
    light: '#C9D8EB',
    highlight: '#F4F9FF',
  };
  const thorBootRamp: ColorRamp = {
    shadow: '#17110E',
    dark: '#33241C',
    mid: '#523B2E',
    light: '#7A5B47',
    highlight: '#B08C6E',
  };
  const thorGoldHairRamp: ColorRamp = {
    shadow: '#5C3B0E',
    dark: '#9A6918',
    mid: '#D49E2A',
    light: '#F2CA52',
    highlight: '#FFF2A6',
  };
  const lokiObsidianArmorRamp: ColorRamp = {
    shadow: '#0B1712',
    dark: '#173026',
    mid: '#285241',
    light: '#417A63',
    highlight: '#6BA88E',
  };
  const lokiBlackHairRamp: ColorRamp = {
    shadow: '#090C10',
    dark: '#161C24',
    mid: '#26303D',
    light: '#3E4D61',
    highlight: '#5E728C',
  };
  // Translucent frozen glacier-ice armor for Jötunn (clearly icy cyan-blue, never generic grey!)
  const jotunnArmorRamp: ColorRamp = {
    shadow: '#061D33',
    dark: '#0E426E',
    mid: '#1E73B0',
    light: '#52B2EB',
    highlight: '#B5EBFF',
  };
  const jotunnIceHighlightRamp: ColorRamp = {
    shadow: '#2D628C',
    dark: '#5298C9',
    mid: '#8FD0F2',
    light: '#D4F2FF',
    highlight: '#FFFFFF',
  };
  const jotunnHairRamp: ColorRamp = {
    shadow: '#59748F',
    dark: '#8EADC7',
    mid: '#C7E0F2',
    light: '#EBF6FF',
    highlight: '#FFFFFF',
  };
  const jotunnBootRamp: ColorRamp = {
    shadow: '#081829',
    dark: '#133557',
    mid: '#245887',
    light: '#4888BD',
    highlight: '#8CC8F2',
  };
  // Burnished Imperial Allfather Gold & Dark Bronze cuirass for Odin (unmistakably regal gold!)
  const odinArmorRamp: ColorRamp = {
    shadow: '#2B1906',
    dark: '#5C370C',
    mid: '#9C6616',
    light: '#D69E2C',
    highlight: '#FCE283',
  };
  const odinRavenMetalRamp: ColorRamp = {
    shadow: '#0D0B14',
    dark: '#1F1A30',
    mid: '#382E54',
    light: '#5B4C82',
    highlight: '#8B7AB8',
  };
  const odinBeardHairRamp: ColorRamp = {
    shadow: '#5A6370',
    dark: '#8E99A8',
    mid: '#C5CFD9',
    light: '#E8EFF5',
    highlight: '#FFFFFF',
  };
  const odinGungnirRamp: ColorRamp = {
    shadow: '#69400C',
    dark: '#A66C14',
    mid: '#DB9E24',
    light: '#F7D252',
    highlight: '#FFF6BA',
  };
  const odinBootRamp: ColorRamp = {
    shadow: '#170E1F',
    dark: '#301C42',
    mid: '#4C2E66',
    light: '#704991',
    highlight: '#9E76BF',
  };

  // Pass 4: Crisp 16-bit outline/crevice shading + Brow Ornaments + Heroic Armor & Cape Shading
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (alive[idx] === 0) continue;

      const ch = outChan[idx];
      let lum = outLum[idx];
      const sIdx = ownerMap[idx];
      const sprite = sIdx >= 0 ? sprites[sIdx] : null;
      const useAccent = accentMask[idx] === 1;
      const role = bulkRole[idx];
      let overrideRgb: RGB | null = null;

      if (headdressMask[idx] === 1 && ch !== 5 && sprite && !sprite.isPhaseGhost) {
        let exposedToCarved = false;
        if (x > 0 && alive[idx - 1] === 0 && channelMap[idx - 1] !== 0) exposedToCarved = true;
        else if (x < width - 1 && alive[idx + 1] === 0 && channelMap[idx + 1] !== 0)
          exposedToCarved = true;
        else if (y > 0 && alive[idx - width] === 0 && channelMap[idx - width] !== 0)
          exposedToCarved = true;
        else if (y < height - 1 && alive[idx + width] === 0 && channelMap[idx + width] !== 0)
          exposedToCarved = true;

        if (exposedToCarved) {
          if (useAccent && localV[idx] > 0.3) {
            lum = Math.min(1, lum + 0.14);
          } else {
            lum = Math.max(0.1, lum * 0.55);
          }
        }

        if (config.ornamentStyle !== 'none' && sprite.headRadiusX >= 5) {
          const u = localU[idx];
          const v = localV[idx];
          const absU = Math.abs(u);

          if (config.ornamentStyle === 'loki-crown') {
            // Clean antique gold brow circlet + jet-black swept outer side-locks + warm crisp shadowed face!
            if (absU >= 0.42 && v < -0.1 && !useAccent && lum >= 0.12) {
              overrideRgb = sampleRamp(lokiBlackHairRamp, Math.min(0.88, lum * 0.92));
            } else if (absU < 0.5 && v >= 0.1 && v <= 0.34 && lum >= 0.14) {
              overrideRgb = sampleRamp(config.ramps.crestAccent, Math.min(0.92, lum * 0.8 + 0.14));
            } else if (absU < 0.48 && v < 0.12 && !useAccent) {
              // Keep inner face & cheeks warm shadowed brown/bronze (crisp dark eyes just like original!)
              overrideRgb = sampleRamp(config.ramps.headdressInner, Math.min(0.62, lum * 0.78));
            }
          } else if (config.ornamentStyle === 'jotunn-frost') {
            // Flowing snow-white frost-giant locks + glacial ice brow circlet + shadowed frost-blue face!
            if (absU >= 0.42 && v < -0.1 && !useAccent && lum >= 0.12) {
              overrideRgb = sampleRamp(jotunnHairRamp, Math.min(0.92, lum * 0.92 + 0.04));
            } else if (absU < 0.5 && v >= 0.1 && v <= 0.34 && lum >= 0.14) {
              overrideRgb = sampleRamp(config.ramps.crestAccent, Math.min(0.96, lum * 0.84 + 0.12));
            } else if (absU < 0.48 && v < 0.12 && !useAccent) {
              overrideRgb = sampleRamp(config.ramps.headdressInner, Math.min(0.66, lum * 0.8));
            }
          } else if (config.ornamentStyle === 'norse-brow') {
            // Preserve dark outline/eye/jaw shadow crispness just like the original 16-bit sprite!
            if (absU >= 0.42 && v < -0.12 && lum >= 0.14) {
              // Flowing shaded golden Norse hair draping cleanly down the sides of the helm to the shoulders
              overrideRgb = sampleRamp(thorGoldHairRamp, Math.min(0.86, lum * 0.9));
            } else if (absU < 0.48 && v >= 0.14 && v <= 0.36 && lum >= 0.14) {
              // Clean forged steel helm brow band across the forehead
              overrideRgb = sampleRamp(config.ramps.feather, Math.min(0.84, lum * 0.78 + 0.1));
            } else if (absU < 0.11 && v >= -0.08 && v <= 0.14 && lum >= 0.16) {
              // Subtle 1px Norse steel nasal guard down the bridge of the nose
              overrideRgb = sampleRamp(config.ramps.feather, Math.min(0.82, lum * 0.74 + 0.1));
            } else if (absU < 0.48 && v < 0.14) {
              // Keep inner face & cheeks warm shadowed brown/bronze (eliminates harsh bright white cheek dots!)
              overrideRgb = sampleRamp(config.ramps.headdressInner, Math.min(0.62, lum * 0.78));
            }
          } else if (config.ornamentStyle === 'odin-allfather') {
            // Flowing silver-white Allfather hair & full sculpted patriarch beard + gilded brow band + warm face & eyepatch!
            const isSideHair = absU >= 0.42 && v < -0.1 && !useAccent;
            const isFullBeard = absU < 0.46 && v < -0.14 && !useAccent;
            const isEyePatch = u >= 0.08 && u <= 0.38 && v >= -0.02 && v <= 0.13;
            const isLeftEye = u <= -0.1 && u >= -0.32 && v >= 0.0 && v <= 0.11;
            const isBrowBand = absU < 0.5 && v >= 0.22 && v <= 0.38;
            if (isBrowBand && lum >= 0.12) {
              // Burnished royal gold Allfather helm brow circlet
              overrideRgb = sampleRamp(config.ramps.trim, Math.min(0.94, lum * 0.84 + 0.12));
            } else if (isFullBeard) {
              // Full sculpted silver-white patriarch beard (no dark dropout gaps!)
              const centerBoost = Math.max(0, 1 - absU / 0.46);
              const depthFade = Math.max(0, 1 - Math.max(0, -v - 0.14) * 0.65);
              const isMouthPart = absU < 0.14 && v >= -0.24 && v <= -0.14;
              const beardT = isMouthPart
                ? 0.34
                : Math.max(0.32, Math.min(0.96, 0.48 + centerBoost * 0.38 + depthFade * 0.1));
              overrideRgb = sampleRamp(odinBeardHairRamp, beardT);
            } else if (isSideHair) {
              // Tapered silver-white temple locks shaded softly under the hat brim
              const underBrimShade = v > -0.24 ? 0.56 : 0.82;
              const edgeShade = absU > 0.54 ? 0.78 : 1.0;
              overrideRgb = sampleRamp(
                odinBeardHairRamp,
                Math.max(0.28, Math.min(0.92, (0.36 + lum * 0.56) * underBrimShade * edgeShade))
              );
            } else if (isEyePatch) {
              // Crisp dark obsidian leather eyepatch over right eye with gilded outer clasp
              overrideRgb =
                u > 0.3 && v >= 0.04
                  ? sampleRamp(config.ramps.trim, 0.72)
                  : sampleRamp(odinRavenMetalRamp, 0.14);
            } else if (isLeftEye) {
              // Crisp dark seeing Allfather eye with subtle ice-blue pupil glint
              const isPupilCenter = u <= -0.16 && u >= -0.24 && v >= 0.03 && v <= 0.08;
              overrideRgb = isPupilCenter
                ? { r: 165, g: 215, b: 245 }
                : sampleRamp(config.ramps.skin, 0.12);
            } else if (absU < 0.44 && v < 0.22 && !useAccent) {
              // Warm sunlit Nordic skin for Odin's forehead, cheeks, and nose bridge
              const faceT = Math.max(0.46, Math.min(0.84, 0.7 - absU * 0.42 + (v < 0.08 ? 0.08 : -0.1)));
              overrideRgb = sampleRamp(config.ramps.skin, faceT);
            }
          } else if (config.ornamentStyle === 'ruby-diadem') {
            if (absU < 0.18 && v > -0.18 && v < 0.16) {
              overrideRgb = sampleRamp(config.ramps.garment, 0.92);
            } else if (absU < 0.56 && v > -0.14 && v < 0.06 && ch === 2) {
              overrideRgb = sampleRamp(config.ramps.trim, 0.82);
            }
          } else if (config.ornamentStyle === 'jade-serpent') {
            if (absU < 0.18 && v > -0.12 && v < 0.22) {
              overrideRgb = sampleRamp(config.ramps.magic, 0.9);
            } else if (absU < 0.42 && v > -0.15 && v < 0.04 && ch === 2) {
              overrideRgb = sampleRamp(config.ramps.crestAccent, 0.78);
            }
          } else if (config.ornamentStyle === 'iron-visor') {
            if (absU < 0.48 && v > -0.18 && v < 0.06 && ch === 2) {
              overrideRgb =
                absU < 0.16
                  ? sampleRamp(config.ramps.magic, 0.88)
                  : sampleRamp(config.ramps.trim, 0.68);
            }
          } else if (config.ornamentStyle === 'glacier-gem') {
            if (absU + Math.abs(v - 0.05) < 0.24) {
              overrideRgb = sampleRamp(config.ramps.crestAccent, 0.96);
            } else if (absU < 0.52 && v > -0.14 && v < 0.04 && ch === 2) {
              overrideRgb = sampleRamp(config.ramps.trim, 0.86);
            }
          } else if (config.ornamentStyle === 'gold-circlet') {
            if (absU < 0.58 && v > -0.1 && v < 0.08) {
              overrideRgb = sampleRamp(config.ramps.trim, 0.84);
            }
          }
        }

        if (!overrideRgb && !useAccent && config.headdressStyle === 'winged-helm' && ch === 3) {
          overrideRgb = sampleRamp(config.ramps.feather, Math.min(0.88, lum * 0.94));
        }
      }

      // Odin Face & Beard Integration on inner face pixels (Blue Shaman's wood/skin mask pixels have headdressMask === 0!)
      if (
        !overrideRgb &&
        (config.ornamentStyle === 'odin-allfather' || config.specialTemplate === 'odin') &&
        headdressMask[idx] === 0 &&
        ch !== 7 &&
        ch !== 3 &&
        sprite &&
        !sprite.isPhaseGhost &&
        sprite.headRadiusX >= 5
      ) {
        const rightX = -sprite.upY;
        const rightY = sprite.upX;
        const dx = x - sprite.headCenterX;
        const dy = y - sprite.headCenterY;
        const u = (dx * rightX + dy * rightY) / sprite.headRadiusX;
        const v = (dx * sprite.upX + dy * sprite.upY) / sprite.headRadiusY;
        const absU = Math.abs(u);

        if (absU <= 0.46 && v >= -0.64 && v <= 0.34 && (ch === 6 || ch === 5 || ch === 2 || ch === 1)) {
          if (v >= 0.16 && v <= 0.34 && absU <= 0.44) {
            // Shaded Nordic forehead & silver-dusted brows directly beneath Odin's hat brim
            const isBrowRidge = v <= 0.24 && absU >= 0.08 && absU <= 0.36;
            overrideRgb = isBrowRidge
              ? sampleRamp(odinBeardHairRamp, 0.72)
              : sampleRamp(config.ramps.skin, 0.54);
          } else if (v >= -0.14 && v < 0.16) {
            // Sculpted sunlit Nordic face (cheeks, nose bridge, seeing left eye, dark eyepatch right eye)
            const isEyePatch = u >= 0.08 && u <= 0.38 && v >= -0.02 && v <= 0.14;
            const isLeftEye = u <= -0.1 && u >= -0.34 && v >= 0.0 && v <= 0.12;
            if (isEyePatch) {
              overrideRgb = sampleRamp(odinRavenMetalRamp, 0.14);
            } else if (isLeftEye) {
              overrideRgb = sampleRamp(config.ramps.skin, 0.16);
            } else if (absU < 0.12) {
              // Crisp sunlit nose bridge
              overrideRgb = sampleRamp(config.ramps.skin, 0.88);
            } else {
              // Warm sculpted cheekbones matching Odin's Nordic skin ramp
              const cheekT = Math.max(0.48, Math.min(0.84, 0.76 - absU * 0.48));
              overrideRgb = sampleRamp(config.ramps.skin, cheekT);
            }
          } else if (v < -0.14 && v >= -0.64) {
            // Flowing silver-white patriarch mustache & tapered chin beard down onto collar
            const beardHalfW = v < -0.45 ? 0.32 : 0.44;
            if (absU <= beardHalfW) {
              const centerBoost = Math.max(0, 1 - absU / beardHalfW);
              const isMouthLine = absU < 0.12 && v >= -0.24 && v <= -0.15;
              const beardT = isMouthLine
                ? 0.36
                : Math.max(0.38, Math.min(0.96, 0.54 + centerBoost * 0.38));
              overrideRgb = sampleRamp(odinBeardHairRamp, beardT);
            }
          }
        }
      }

      // Heroic Bulk Roles (clean 16-bit sculpted armor, subtle shoulders, antique gold belt, rich crimson cape)
      if (!overrideRgb && sprite && !sprite.isPhaseGhost && role > 0) {
        const relY = (y - sprite.y) / Math.max(1, sprite.h);
        const dxFromHead = x - sprite.headCenterX;

        if (role === 1) {
          if (config.specialTemplate === 'thor') {
            // Smooth, cohesive 16-bit Asgardian steel breastplate (matching the crisp tonal quality of the reference tunic)
            const isShoulderCap = relY < 0.41 && Math.abs(dxFromHead) >= 2.7;
            if (isShoulderCap) {
              overrideRgb = sampleRamp(config.ramps.feather, Math.min(0.86, lum * 0.9 + 0.04));
            } else {
              overrideRgb = sampleRamp(thorDarkArmorRamp, Math.min(0.92, lum * 0.94));
            }
          } else if (config.specialTemplate === 'loki') {
            // Smooth, cohesive 16-bit forest-obsidian cuirass with crisp antique gold shoulder trim (zero flat yellow chest blobs!)
            const isGoldShoulderTrim = relY < 0.39 && Math.abs(dxFromHead) >= 2.6 && lum >= 0.22;
            overrideRgb = isGoldShoulderTrim
              ? sampleRamp(config.ramps.trim, Math.min(0.86, lum * 0.88 + 0.06))
              : sampleRamp(lokiObsidianArmorRamp, Math.min(0.94, lum * 0.95));
          } else if (config.specialTemplate === 'jotunn') {
            // Deep glacier-iron frost-giant cuirass with frosted snow-silver shoulder pauldrons
            const isFrostShoulder = relY < 0.41 && Math.abs(dxFromHead) >= 2.6 && lum >= 0.18;
            overrideRgb = isFrostShoulder
              ? sampleRamp(config.ramps.trim, Math.min(0.92, lum * 0.9 + 0.06))
              : sampleRamp(jotunnArmorRamp, Math.min(0.94, lum * 0.95));
          } else if (config.specialTemplate === 'odin') {
            // Imperial Burnished Gold Allfather cuirass with raven-obsidian pauldrons & tapered silver patriarch beard tip
            const isRavenPauldron = relY < 0.41 && Math.abs(dxFromHead) >= 2.5 && lum >= 0.16;
            const isBeardTipOnChest =
              (relY < 0.39 && Math.abs(dxFromHead) <= 1.8) ||
              (relY < 0.43 && Math.abs(dxFromHead) <= 0.95);
            overrideRgb = isBeardTipOnChest
              ? sampleRamp(odinBeardHairRamp, Math.min(0.95, 0.74 + (1 - Math.abs(dxFromHead) / 2.2) * 0.2))
              : isRavenPauldron
                ? sampleRamp(odinRavenMetalRamp, Math.min(0.92, lum * 0.92 + 0.06))
                : sampleRamp(odinArmorRamp, Math.min(0.96, lum * 0.94 + 0.04));
          } else {
            overrideRgb = sampleRamp(config.ramps.garment, lum);
          }
        } else if (role === 3) {
          // Sleek Norse leather/obsidian/frost-iron boots with crisp top cuff trim
          const isBootCuff = relY < 0.845;
          if (config.specialTemplate === 'thor') {
            overrideRgb = isBootCuff
              ? sampleRamp(config.ramps.trim, Math.min(0.9, lum * 0.9 + 0.1))
              : sampleRamp(thorBootRamp, Math.min(0.88, lum * 0.92));
          } else if (config.specialTemplate === 'loki') {
            overrideRgb = isBootCuff
              ? sampleRamp(config.ramps.trim, Math.min(0.88, lum * 0.88 + 0.08))
              : sampleRamp(lokiBlackHairRamp, Math.min(0.82, lum * 0.85));
          } else if (config.specialTemplate === 'jotunn') {
            overrideRgb = isBootCuff
              ? sampleRamp(jotunnHairRamp, Math.min(0.94, lum * 0.9 + 0.08))
              : sampleRamp(jotunnBootRamp, Math.min(0.86, lum * 0.9));
          } else if (config.specialTemplate === 'odin') {
            overrideRgb = isBootCuff
              ? sampleRamp(config.ramps.trim, Math.min(0.92, lum * 0.9 + 0.1))
              : sampleRamp(odinBootRamp, Math.min(0.86, lum * 0.9));
          } else {
            overrideRgb = sampleRamp(config.ramps.wood, lum);
          }
        } else if (role === 4) {
          // Sculpted royal battle cape (rich 16-bit cloth shading)
          overrideRgb = sampleRamp(config.ramps.garment, lum);
        } else if (role === 5) {
          // Crisp burnished antique gold war-belt
          overrideRgb = sampleRamp(config.ramps.trim, Math.max(0.28, Math.min(0.9, lum * 0.88 + 0.1)));
        }
      }

      // Thor Special: Steel helmet dome, sleek steel chestplate & gold war-belt
      if (
        config.specialTemplate === 'thor' &&
        !overrideRgb &&
        ch === 3 &&
        sprite &&
        !sprite.isPhaseGhost
      ) {
        const distToHead = Math.hypot(x - sprite.headCenterX, y - sprite.headCenterY);
        const relY = (y - sprite.y) / Math.max(1, sprite.h);

        if (distToHead <= Math.max(sprite.headRadiusX, sprite.headRadiusY) * 0.95 && relY < 0.42) {
          overrideRgb = sampleRamp(config.ramps.feather, Math.min(1, lum * 1.05));
        } else if (relY > 0.34 && relY < 0.6) {
          overrideRgb = sampleRamp(thorDarkArmorRamp, Math.min(0.92, lum * 0.94));
        } else if (relY >= 0.6 && relY < 0.68) {
          overrideRgb = sampleRamp(config.ramps.trim, Math.min(1, lum + 0.15));
        }
      }

      // Loki Special: Carve out embedded original blue crown dome + clean forest-obsidian tunic shading
      if (
        config.specialTemplate === 'loki' &&
        !overrideRgb &&
        ch === 3 &&
        sprite &&
        !sprite.isPhaseGhost
      ) {
        const distToHead = Math.hypot(x - sprite.headCenterX, y - sprite.headCenterY);
        const relY = (y - sprite.y) / Math.max(1, sprite.h);

        if (distToHead <= Math.max(sprite.headRadiusX, sprite.headRadiusY) * 0.95 && relY < 0.4) {
          const localVy = (y - sprite.headCenterY) / Math.max(4, sprite.headRadiusY);
          if (localVy < -0.45) {
            continue;
          }
          overrideRgb = sampleRamp(
            localVy < -0.1 ? config.ramps.crestAccent : lokiBlackHairRamp,
            Math.min(0.92, lum * 0.94)
          );
        } else if (relY > 0.34 && relY < 0.6) {
          overrideRgb = sampleRamp(lokiObsidianArmorRamp, Math.min(0.94, lum * 0.95));
        } else if (relY >= 0.6 && relY < 0.67) {
          overrideRgb = sampleRamp(config.ramps.trim, Math.max(0.28, Math.min(0.9, lum * 0.88 + 0.1)));
        }
      }

      // Jötunn Special: Glacier-iron torso & crystalline frost crown dome (cleanly matching Thor & Loki discipline)
      if (
        config.specialTemplate === 'jotunn' &&
        !overrideRgb &&
        ch === 3 &&
        sprite &&
        !sprite.isPhaseGhost
      ) {
        const distToHead = Math.hypot(x - sprite.headCenterX, y - sprite.headCenterY);
        const relY = (y - sprite.y) / Math.max(1, sprite.h);

        if (distToHead <= Math.max(sprite.headRadiusX, sprite.headRadiusY) * 0.95 && relY < 0.4) {
          overrideRgb = sampleRamp(config.ramps.crestAccent, Math.min(0.96, lum * 0.95 + 0.05));
        } else if (relY > 0.34 && relY < 0.6) {
          overrideRgb = sampleRamp(jotunnArmorRamp, Math.min(0.94, lum * 0.95));
        } else if (relY >= 0.6 && relY < 0.67) {
          overrideRgb = sampleRamp(config.ramps.trim, Math.max(0.32, Math.min(0.94, lum * 0.9 + 0.08)));
        }
      }

      // Odin Special: Allfather steel-and-gold helm dome & slate armor chest with gold war-belt
      if (
        config.specialTemplate === 'odin' &&
        !overrideRgb &&
        ch === 3 &&
        sprite &&
        !sprite.isPhaseGhost
      ) {
        const distToHead = Math.hypot(x - sprite.headCenterX, y - sprite.headCenterY);
        const relY = (y - sprite.y) / Math.max(1, sprite.h);

        if (distToHead <= Math.max(sprite.headRadiusX, sprite.headRadiusY) * 0.95 && relY < 0.4) {
          overrideRgb = sampleRamp(config.ramps.feather, Math.min(0.96, lum * 1.02));
        } else if (relY > 0.34 && relY < 0.6) {
          overrideRgb = sampleRamp(odinArmorRamp, Math.min(0.94, lum * 0.95));
        } else if (relY >= 0.6 && relY < 0.67) {
          overrideRgb = sampleRamp(config.ramps.trim, Math.max(0.32, Math.min(0.94, lum * 0.9 + 0.08)));
        }
      }

      if (mjolnirMask[idx] === 1) {
        overrideRgb = sampleRamp(thorSteelHighlightRamp, lum);
      } else if (lokiGemMask[idx] === 1) {
        overrideRgb = sampleRamp(config.ramps.magic, 0.96);
      } else if (jotunnIceMask[idx] === 1) {
        overrideRgb = sampleRamp(jotunnIceHighlightRamp, lum);
      } else if (odinGungnirMask[idx] === 1) {
        overrideRgb = sampleRamp(odinGungnirRamp, lum);
      }

      let rgb: RGB;
      if (overrideRgb) {
        rgb = overrideRgb;
      } else if (useAccent) {
        rgb = sampleRamp(config.ramps.crestAccent, Math.min(1, lum * 1.1));
      } else {
        switch (ch) {
          case 1:
            rgb = sampleRamp(config.ramps.feather, lum);
            break;
          case 2:
            rgb = sampleRamp(config.ramps.headdressInner, lum);
            break;
          case 3:
            rgb = sampleRamp(config.ramps.garment, lum);
            break;
          case 4:
            rgb = sampleRamp(config.ramps.trim, lum);
            break;
          case 5:
            rgb = sampleRamp(config.ramps.skin, lum);
            break;
          case 6:
            rgb = sampleRamp(config.ramps.wood, lum);
            break;
          case 7:
            rgb = sampleRamp(config.ramps.magic, lum);
            break;
          default:
            rgb = sampleRamp(config.ramps.feather, lum);
        }
      }

      const o = idx * 4;
      dst[o] = rgb.r;
      dst[o + 1] = rgb.g;
      dst[o + 2] = rgb.b;
      dst[o + 3] = 255;
    }
  }

  return out;
}

/** Converts an ImageData to an offscreen HTMLCanvasElement for crisp nearest-neighbor blitting & PNG export */
export function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/** Triggers a clean browser PNG download for any canvas */
export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/** Builds a combined master sprite sheet PNG containing all sprite sheets side-by-side without clipping */
export function buildCombinedMasterAtlas(
  canvases: HTMLCanvasElement[],
  padding = 16
): HTMLCanvasElement {
  if (canvases.length === 0) {
    const empty = document.createElement('canvas');
    empty.width = 1;
    empty.height = 1;
    return empty;
  }
  const cellW = Math.max(...canvases.map((c) => c.width));
  const cellH = Math.max(...canvases.map((c) => c.height));
  const cols = canvases.length >= 12 ? 4 : canvases.length >= 9 ? 3 : 2;
  const rows = Math.ceil(canvases.length / cols);

  const master = document.createElement('canvas');
  master.width = cols * cellW + (cols - 1) * padding;
  master.height = rows * cellH + (rows - 1) * padding;
  const ctx = master.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  canvases.forEach((c, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = col * (cellW + padding) + Math.floor((cellW - c.width) / 2);
    const oy = row * (cellH + padding) + Math.floor((cellH - c.height) / 2);
    ctx.drawImage(c, ox, oy);
  });

  return master;
}

/** Generates a JSON atlas manifest with all sprite frame coordinates */
export function downloadAtlasJson(
  sprites: SpriteBounds[],
  filename: string,
  sheetWidth = 475,
  sheetHeight = 506
): void {
  const payload = {
    meta: {
      generator: 'General Sprite Forge',
      sheetWidth,
      sheetHeight,
      totalSprites: sprites.length,
    },
    frames: sprites.map((s) => ({
      id: s.id,
      ...(s.origNum !== undefined ? { origNum: s.origNum } : {}),
      ...(s.groupIdx !== undefined ? { groupIdx: s.groupIdx } : {}),
      x: s.x,
      y: s.y,
      w: s.w,
      h: s.h,
      isPhaseGhost: s.isPhaseGhost,
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
