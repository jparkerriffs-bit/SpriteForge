import { KNIGHT_FRAME_MANIFEST } from './knightManifest';
import type { ColorRamp, GeneralConfig, SpriteBounds } from './types';

export interface AnalyzedKnightSheet {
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
 * Exact channel classifier tuned specifically to the 65-color Original Knight RGBA palette:
 *   0 = Transparent
 *   1 = Dark Hair / Helm Base / Deep Charcoal Outlines (#0b0f0b, #171b17, #232723, #232323, #2f332f)
 *   2 = Sage-Olive Armored Greaves & Curved Sword Blade (#778f77 .. #373f37)
 *   3 = Royal Blue Heraldic Waist Sash (#878beb .. #0f0f3b)
 *   4 = Warm Bronze Muscular Skin (#df9773 .. #331717)
 *   5 = Warm Leather Boots & Wood (#9b7753 .. #0b0b07)
 *   6 = Pale Steel / Khaki Trim (#9f936f .. #433b2b)
 *   7 = Flame / Torch / Ember & Red FX (#efc75b, #df9b1f, #db8707, #bf6f17, #a35b23, #874b27, #872b07, #7f0707..#3f0707, #d7afd7)
 */
function classifyKnightPixel(r: number, g: number, b: number, a: number): number {
  if (a < 10) return 0;

  // 1. Royal blue waist sash / team banner
  if (b > r + 16 && b > g + 8) {
    return 3;
  }

  // 2. Spark / magenta-white flash pixel (#d7afd7 or #2b132b)
  if (r >= 40 && b >= 40 && g < r - 12 && Math.abs(r - b) <= 12) {
    return 7;
  }

  // 3. Fire / flame / gold-amber / bright blood-red FX
  if (
    (r >= 130 && g >= 40 && b <= 42 && r > b + 90) ||
    (r >= 60 && g <= 18 && b <= 18) ||
    (r >= 220 && g >= 180 && b <= 100)
  ) {
    return 7;
  }

  // 4. Deep dark hair / charcoal / outline
  if (r <= 48 && g <= 54 && b <= 48 && Math.abs(r - b) <= 10) {
    return 1;
  }

  // 5. Sage-olive greaves & sword arc (green channel clearly leads)
  if (g >= r + 4 && g >= b + 4) {
    return 2;
  }
  if (r === 51 && g === 63 && b === 63) {
    return 2;
  }

  // 6. Pale khaki / steel highlight trim (#9f936f .. #433b2b)
  const rgDiff = r - g;
  if (rgDiff >= 4 && rgDiff <= 14 && g - b >= 14) {
    return 6;
  }

  // 7. Warm bronze skin vs warm leather boots/wood
  // In the 65-color Knight palette, skin pixels have a slightly rose-warm bias (g - b <= 28, r - g >= 22),
  // whereas leather boots/wood have a stronger yellow-brown bias (g - b >= 18 and r - g <= 30)
  // Exact lookup for the 7 skin shades (#df9773, #bf8367, #9f6b5b, #734b43, #533733, #432b2b, #331717)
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

  // Remaining warm browns are boots / wood
  if (r >= g && g >= b) {
    return 5;
  }

  return 1;
}

/**
 * Analyzes the packed OriginalKnightSheet.png using the exact 476-frame manifest.
 */
export function analyzeKnightSpriteSheet(imageData: ImageData): AnalyzedKnightSheet {
  const { width, height, data } = imageData;
  const total = width * height;
  const channels = new Uint8Array(total);
  const spriteIds = new Int16Array(total);
  spriteIds.fill(-1);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    channels[i] = classifyKnightPixel(data[o], data[o + 1], data[o + 2], data[o + 3]);
  }

  const sprites: SpriteBounds[] = [];

  for (const rect of KNIGHT_FRAME_MANIFEST) {
    let area = 0;
    let darkTopSumX = 0;
    let darkTopSumY = 0;
    let darkTopCount = 0;
    let skinSumX = 0;
    let skinSumY = 0;
    let skinCount = 0;
    let garmentSumX = 0;
    let garmentSumY = 0;
    let garmentCount = 0;
    let greaveCount = 0;
    let magicCount = 0;

    // Assign exact manifest sprite ID to every opaque pixel inside rect
    for (let y = rect.y; y < rect.y + rect.h; y++) {
      for (let x = rect.x; x < rect.x + rect.w; x++) {
        const idx = y * width + x;
        const ch = channels[idx];
        if (ch === 0) continue;
        spriteIds[idx] = rect.id;
        area++;

        const ry = (y - rect.y) / Math.max(1, rect.h);
        if (ch === 1 && ry <= 0.42) {
          darkTopSumX += x;
          darkTopSumY += y;
          darkTopCount++;
        } else if (ch === 4) {
          skinSumX += x;
          skinSumY += y;
          skinCount++;
        } else if (ch === 3) {
          garmentSumX += x;
          garmentSumY += y;
          garmentCount++;
        } else if (ch === 2) {
          greaveCount++;
        } else if (ch === 7) {
          magicCount++;
        }
      }
    }

    const isShockGhost = rect.groupIdx === 19;

    // Determine head center: prioritize dark hair/helm pixels in the upper portion of the sprite
    let headCenterX = rect.x + rect.w * 0.5;
    let headCenterY = rect.y + rect.h * 0.18;

    if (darkTopCount >= 4) {
      headCenterX = darkTopSumX / darkTopCount;
      headCenterY = darkTopSumY / darkTopCount;
    } else if (skinCount > 0) {
      headCenterX = skinSumX / skinCount;
      headCenterY = rect.y + rect.h * 0.22;
    }

    // Determine pose up-vector (head relative to waist/sash)
    let upX = 0;
    let upY = -1;
    if (garmentCount > 0) {
      const gx = garmentSumX / garmentCount;
      const gy = garmentSumY / garmentCount;
      const vx = headCenterX - gx;
      const vy = headCenterY - gy;
      const len = Math.hypot(vx, vy);
      if (len > 3) {
        upX = vx / len;
        upY = vy / len;
      }
    }

    sprites.push({
      id: rect.id,
      origNum: rect.origNum,
      groupIdx: rect.groupIdx,
      x: rect.x,
      y: rect.y,
      w: rect.w,
      h: rect.h,
      area,
      isPhaseGhost: isShockGhost,
      headCenterX,
      headCenterY,
      headRadiusX: Math.max(3.5, Math.min(6, rect.w * 0.24)),
      headRadiusY: Math.max(3.5, Math.min(5.5, rect.h * 0.2)),
      upX,
      upY,
      featherCount: darkTopCount,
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
 * Renders a crisp 16-bit remade Knight sprite sheet (693 x 762, 476 frames)
 * preserving pixel-perfect outlines, clean forged helmets with sculpted crests/plumes/horns,
 * sculpted breastplates/cuirasses, gleaming blades on slash frames, and optional capes.
 */
export function renderKnightSpriteSheet(
  analyzed: AnalyzedKnightSheet,
  config: GeneralConfig
): ImageData {
  const { width, height, originalData, channels, spriteIds, sprites } = analyzed;
  const out = new Uint8ClampedArray(originalData.data);

  if (config.isOriginal) {
    return new ImageData(out, width, height);
  }

  const helmRamp = rampToRgbArray(config.ramps.feather);
  const greaveRamp = rampToRgbArray(config.ramps.headdressInner);
  const sashRamp = rampToRgbArray(config.ramps.garment);
  const trimRamp = rampToRgbArray(config.ramps.trim);
  const skinRamp = rampToRgbArray(config.ramps.skin);
  const bootRamp = rampToRgbArray(config.ramps.wood);
  const flameRamp = rampToRgbArray(config.ramps.magic);
  const crestRamp = rampToRgbArray(config.ramps.crestAccent);

  // Track pixels safely written per sprite so crests/capes never bleed into neighbor frames
  const outOwner = new Int16Array(spriteIds);
  const armorStyle = config.ornamentStyle;
  const helmStyle = config.headdressStyle;
  const sculpt = Math.max(0.2, Math.min(1, config.sculptDepth));
  const bulk = Math.max(0, Math.min(1, config.bodyBulk ?? 0));

  const setPx = (x: number, y: number, rgb: RGB, ownerId: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (outOwner[idx] !== -1 && outOwner[idx] !== ownerId) return;
    const o = idx * 4;
    out[o] = rgb.r;
    out[o + 1] = rgb.g;
    out[o + 2] = rgb.b;
    out[o + 3] = 255;
    outOwner[idx] = ownerId;
  };

  // Helper: check if a transparent coordinate is collision-free (no OTHER sprite within 1px)
  const canExtendAt = (x: number, y: number, ownerId: number): boolean => {
    if (x < 0 || x >= width || y < 0 || y >= height) return false;
    const idx = y * width + x;
    if (outOwner[idx] !== -1 && outOwner[idx] !== ownerId) return false;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const oId = spriteIds[ny * width + nx];
        if (oId !== -1 && oId !== ownerId) return false;
      }
    }
    return true;
  };

  for (const sp of sprites) {
    const isShock = sp.groupIdx === 19;
    const isVortex = sp.groupIdx === 14;
    const isSlash = sp.groupIdx === 11;
    const isUpright = !isShock && !isVortex && sp.upY < -0.58 && sp.h >= 19;

    // Precompute sash (waist) centroid and head/torso landmarks for this frame
    let sashSumX = 0;
    let sashSumY = 0;
    let sashMinY = sp.y + sp.h;
    let sashMaxY = sp.y;
    let sashCnt = 0;

    let hairMinX = sp.x + sp.w;
    let hairMaxX = sp.x;
    let hairMinY = sp.y + sp.h;
    let hairMaxY = sp.y;
    let hairCnt = 0;

    for (let y = sp.y; y < sp.y + sp.h; y++) {
      for (let x = sp.x; x < sp.x + sp.w; x++) {
        const idx = y * width + x;
        if (spriteIds[idx] !== sp.id) continue;
        const ch = channels[idx];
        if (ch === 3) {
          sashSumX += x;
          sashSumY += y;
          if (y < sashMinY) sashMinY = y;
          if (y > sashMaxY) sashMaxY = y;
          sashCnt++;
        }
        // Hair/head pixels are dark pixels near the detected head center
        if (
          !isShock &&
          !isVortex &&
          (ch === 1 || ch === 2) &&
          Math.hypot(x - sp.headCenterX, y - sp.headCenterY) <= 5.5 &&
          y <= sp.y + sp.h * 0.45
        ) {
          if (x < hairMinX) hairMinX = x;
          if (x > hairMaxX) hairMaxX = x;
          if (y < hairMinY) hairMinY = y;
          if (y > hairMaxY) hairMaxY = y;
          hairCnt++;
        }
      }
    }

    const waistX = sashCnt > 0 ? sashSumX / sashCnt : sp.x + sp.w * 0.5;
    const waistY = sashCnt > 0 ? sashSumY / sashCnt : sp.y + sp.h * 0.62;
    const headX = hairCnt >= 3 ? (hairMinX + hairMaxX) * 0.5 : sp.headCenterX;
    const headTopY = hairCnt >= 3 ? hairMinY : Math.round(sp.headCenterY - 2);
    const headBotY = hairCnt >= 3 ? hairMaxY : Math.round(sp.headCenterY + 2);

    // ------------------------------------------------------------------
    // PASS 1: Base 16-bit Material Remapping for Every Pixel in Frame
    // ------------------------------------------------------------------
    for (let y = sp.y; y < sp.y + sp.h; y++) {
      for (let x = sp.x; x < sp.x + sp.w; x++) {
        const idx = y * width + x;
        if (spriteIds[idx] !== sp.id) continue;
        const o = idx * 4;
        const r = originalData.data[o];
        const g = originalData.data[o + 1];
        const b = originalData.data[o + 2];
        const ch = channels[idx];
        const lum = rgbLuminance(r, g, b);

        // Electrocuted / Lightning-Shock frames (G19): preserve iconic dark spiked silhouette with faction glow highlights
        if (isShock) {
          if (lum < 0.14) {
            setPx(x, y, helmRamp[0], sp.id);
          } else {
            const t = Math.max(0, Math.min(1, (lum - 0.12) / 0.48));
            setPx(x, y, sampleRamp(flameRamp, t * 0.72), sp.id);
          }
          continue;
        }

        // Standard material channels
        if (ch === 3) {
          // Royal blue waist sash -> Knight heraldic sash
          const t = Math.max(0, Math.min(1, (lum - 0.1) / 0.52));
          setPx(x, y, sampleRamp(sashRamp, t), sp.id);
          continue;
        }

        if (ch === 7) {
          // Flame / torch / ember FX
          const t = Math.max(0, Math.min(1, (lum - 0.12) / 0.72));
          setPx(x, y, sampleRamp(flameRamp, t), sp.id);
          continue;
        }

        if (ch === 6) {
          // Pale khaki pixels: on the legs/pants these are sunlit fabric highlights (e.g. front thigh);
          // map pants-adjacent khaki pixels to the bright highlight end of the Pants ramp so the entire pants recolor cleanly!
          let adjacentToPants = false;
          if (!isVortex && y > headBotY) {
            for (let dy = -1; dy <= 1 && !adjacentToPants; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = x + dx;
                const ny = y + dy;
                if (nx < sp.x || nx >= sp.x + sp.w || ny < sp.y || ny >= sp.y + sp.h) continue;
                const nIdx = ny * width + nx;
                if (spriteIds[nIdx] === sp.id && channels[nIdx] === 2) {
                  adjacentToPants = true;
                  break;
                }
              }
            }
          }
          if (adjacentToPants) {
            const tPantsHi = Math.max(0.72, Math.min(0.98, 0.72 + (lum - 0.42) * 1.1));
            setPx(x, y, sampleRamp(greaveRamp, tPantsHi), sp.id);
          } else {
            const t = Math.max(0, Math.min(1, (lum - 0.22) / 0.42));
            setPx(x, y, sampleRamp(trimRamp, t), sp.id);
          }
          continue;
        }

        if (ch === 5) {
          // Boots / leather / dark warm outline
          const t = Math.max(0, Math.min(1, (lum - 0.05) / 0.48));
          setPx(x, y, sampleRamp(bootRamp, t), sp.id);
          continue;
        }

        if (ch === 2) {
          // Sage-olive pixels: pants/greaves OR original dark-olive hair highlights at the crown
          const distToHead = Math.hypot(x - headX, y - (headTopY + 2));
          const isHeadPixel = !isVortex && y <= headBotY + 1 && distToHead <= 5.4;

          if (isHeadPixel) {
            if (helmStyle !== 'knight-original') {
              // Convert dark olive hair dome into forged metallic Knight helmet
              const domeRelX = (x - headX) / 3.5;
              const domeRelY = (y - headTopY) / Math.max(2, headBotY - headTopY + 1);
              const metallicShade =
                0.78 - Math.abs(domeRelX) * 0.35 - Math.max(0, domeRelY - 0.25) * 0.45;
              setPx(x, y, sampleRamp(helmRamp, Math.max(0.18, Math.min(0.96, metallicShade))), sp.id);
            } else {
              // Preserve original warrior hair pixels without tinting them with pants color
              setPx(x, y, { r, g, b }, sp.id);
            }
          } else {
            // Pants / armored greaves (remap full luminance range cleanly)
            const t = Math.max(0, Math.min(1, (lum - 0.14) / 0.42));
            setPx(x, y, sampleRamp(greaveRamp, t), sp.id);
          }
          continue;
        }

        if (ch === 1) {
          // Dark charcoal/hair pixels
          const distToHead = Math.hypot(x - headX, y - (headTopY + 2));
          const isHeadPixel = !isVortex && y <= headBotY + 1 && distToHead <= 5.4;

          if (isHeadPixel) {
            if (helmStyle !== 'knight-original') {
              // Sculpt crisp 16-bit Knight helmet dome with visor slit & metallic highlight
              const dyHead = y - headTopY;
              const dxHead = x - headX;
              const headH = Math.max(3, headBotY - headTopY + 1);
              const isVisorRow = dyHead >= Math.floor(headH * 0.55) && dyHead <= Math.floor(headH * 0.78);
              if (isVisorRow && Math.abs(dxHead) <= 2.2 && lum < 0.12) {
                // Crisp dark visor eye-slit
                setPx(x, y, helmRamp[0], sp.id);
              } else {
                // Forged steel dome shading (brighter toward crown & center-left light source)
                const crownT =
                  0.76 -
                  Math.abs(dxHead - -0.4) * 0.15 -
                  Math.max(0, dyHead / headH) * 0.32;
                setPx(x, y, sampleRamp(helmRamp, Math.max(0.12, Math.min(0.94, crownT))), sp.id);
              }
            } else {
              // Preserve original dark warrior hair cleanly
              setPx(x, y, { r, g, b }, sp.id);
            }
          } else {
            // Keep crisp dark structural outlines neutral so bright pants colors never bleed into outlines
            setPx(x, y, { r, g, b }, sp.id);
          }
          continue;
        }

        if (ch === 4) {
          // Skin pixels: remap skin tone, AND if armorStyle !== 'knight-bare', sculpt clean 16-bit torso tunic or cuirass!
          const tSkin = Math.max(0, Math.min(1, (lum - 0.12) / 0.58));

          if (!isVortex && armorStyle !== 'knight-bare' && sashCnt > 0) {
            // Compute local torso coordinates along the sprite's up vector (handles upright, leaning, AND tilted poses!)
            const rx = x - waistX;
            const ry = y - waistY;
            const waistToHead = Math.max(5, Math.hypot(headX - waistX, headBotY - waistY));
            const alongUp = (rx * sp.upX + ry * sp.upY) / waistToHead;
            const perpX = -sp.upY;
            const perpY = sp.upX;
            const lateral = rx * perpX + ry * perpY;
            const absLat = Math.abs(lateral);

            const torsoHalfWidth =
              armorStyle === 'knight-paladin'
                ? 3.4 + alongUp * 2.1 + bulk * 0.6
                : armorStyle === 'knight-cuirass'
                  ? 3.0 + alongUp * 1.9 + bulk * 0.5
                  : armorStyle === 'knight-tunic'
                    ? 2.9 + alongUp * 1.5 + bulk * 0.35
                    : 2.8 + alongUp * 1.3;

            const inTorsoCore =
              alongUp >= 0.04 &&
              alongUp <= 0.92 &&
              absLat <= torsoHalfWidth;

            if (inTorsoCore) {
              // Waist belt line right above the lower tunic/sash
              if (alongUp <= 0.17) {
                const beltShade = absLat <= 1.2 ? 0.92 : 0.52 - absLat * 0.06;
                setPx(x, y, sampleRamp(trimRamp, Math.max(0.18, beltShade)), sp.id);
                continue;
              }

              // Full Cloth Battle Tunic using the Tunic color (garment / sashRamp)
              if (armorStyle === 'knight-tunic') {
                const centerFold = Math.max(0, 1 - absLat / Math.max(2, torsoHalfWidth));
                if (alongUp >= 0.82 && absLat <= 2.0) {
                  // Crisp collar neckline trim
                  setPx(x, y, sampleRamp(trimRamp, 0.55 + centerFold * 0.3), sp.id);
                } else {
                  const clothT = Math.max(
                    0.12,
                    Math.min(0.92, tSkin * 0.72 + centerFold * 0.2 - (alongUp < 0.3 ? 0.08 : 0))
                  );
                  setPx(x, y, sampleRamp(sashRamp, clothT), sp.id);
                }
                continue;
              }

              // Gold collar/gorget rim at top of cuirass (cuirass & paladin)
              if (alongUp >= 0.8 && absLat <= 2.4 && armorStyle !== 'knight-brigandine') {
                setPx(x, y, sampleRamp(trimRamp, 0.72 - absLat * 0.12), sp.id);
                continue;
              }

              // Shoulder pauldron caps on upper outer edges (paladin & cuirass)
              const isPauldron =
                armorStyle !== 'knight-brigandine' &&
                alongUp >= 0.58 &&
                alongUp <= 0.9 &&
                absLat >= torsoHalfWidth - 1.5;

              if (isPauldron) {
                const pShade =
                  armorStyle === 'knight-paladin'
                    ? sampleRamp(trimRamp, 0.45 + tSkin * 0.5)
                    : sampleRamp(helmRamp, 0.35 + tSkin * 0.55);
                setPx(x, y, pShade, sp.id);
                continue;
              }

              // Sculpted chestplate shading
              const centerRidge = Math.max(0, 1 - absLat / Math.max(2, torsoHalfWidth));
              if (armorStyle === 'knight-brigandine') {
                const vestT = Math.max(0.12, Math.min(0.86, tSkin * 0.72 + centerRidge * 0.16));
                setPx(x, y, sampleRamp(greaveRamp, vestT), sp.id);
              } else {
                const plateT = Math.max(
                  0.14,
                  Math.min(0.96, tSkin * 0.68 + centerRidge * 0.28 + (alongUp > 0.55 ? 0.08 : -0.06))
                );
                if (armorStyle === 'knight-paladin' && absLat <= 0.85 && alongUp >= 0.28 && alongUp <= 0.72) {
                  setPx(x, y, sampleRamp(sashRamp, 0.45 + centerRidge * 0.35), sp.id);
                } else {
                  setPx(x, y, sampleRamp(helmRamp, plateT), sp.id);
                }
              }
              continue;
            }
          }

          // Bare skin (arms, hands, face, neck, or bare-torso mode)
          setPx(x, y, sampleRamp(skinRamp, tSkin), sp.id);
        }
      }
    }

    // ------------------------------------------------------------------
    // PASS 2: Crisp Forged Helmet Crest / Plume / Horns / Crown (Safe Collision-Free Margin)
    // ------------------------------------------------------------------
    if (!isShock && !isVortex && helmStyle !== 'knight-original' && config.allowTipExtensions && hairCnt >= 3) {
      const hx = Math.round(headX);
      const hy = headTopY;

      const paintCrest = (px: number, py: number, rgb: RGB) => {
        if (canExtendAt(px, py, sp.id)) {
          setPx(px, py, rgb, sp.id);
        }
      };

      // Subtle brow band on the helmet itself
      if (config.accentTips && isUpright && headBotY - headTopY >= 2) {
        const browY = hy + 1;
        for (let dx = -2; dx <= 2; dx++) {
          const px = hx + dx;
          if (px >= sp.x && px < sp.x + sp.w && spriteIds[browY * width + px] === sp.id) {
            const c = channels[browY * width + px];
            if (c === 1 || c === 2) {
              const shade = Math.abs(dx) === 0 ? 0.92 : Math.abs(dx) === 1 ? 0.65 : 0.38;
              setPx(px, browY, sampleRamp(trimRamp, shade), sp.id);
            }
          }
        }
      }

      if (helmStyle === 'knight-plume') {
        const plumeH = sculpt >= 0.6 ? 3 : 2;
        paintCrest(hx, hy - 1, crestRamp[3]);
        paintCrest(hx - 1, hy - 1, crestRamp[2]);
        paintCrest(hx + 1, hy - 1, crestRamp[1]);
        if (plumeH >= 2) {
          paintCrest(hx, hy - 2, crestRamp[4]);
          paintCrest(hx + 1, hy - 2, crestRamp[2]);
          paintCrest(hx + 2, hy - 1, crestRamp[1]);
        }
        if (plumeH >= 3) {
          paintCrest(hx + 1, hy - 3, crestRamp[3]);
          paintCrest(hx + 2, hy - 2, crestRamp[2]);
        }
      } else if (helmStyle === 'knight-horned') {
        const hornH = sculpt >= 0.65 ? 3 : 2;
        for (const side of [-1, 1] as const) {
          paintCrest(hx + side * 3, hy, crestRamp[2]);
          paintCrest(hx + side * 3, hy - 1, crestRamp[3]);
          paintCrest(hx + side * 4, hy - 1, crestRamp[2]);
          if (hornH >= 2) {
            paintCrest(hx + side * 4, hy - 2, crestRamp[4]);
          }
          if (hornH >= 3) {
            paintCrest(hx + side * 3, hy - 3, crestRamp[4]);
          }
        }
      } else if (helmStyle === 'knight-crowned') {
        paintCrest(hx - 2, hy - 1, trimRamp[2]);
        paintCrest(hx - 1, hy - 1, trimRamp[1]);
        paintCrest(hx, hy - 1, trimRamp[3]);
        paintCrest(hx + 1, hy - 1, trimRamp[1]);
        paintCrest(hx + 2, hy - 1, trimRamp[2]);
        paintCrest(hx - 2, hy - 2, trimRamp[4]);
        paintCrest(hx, hy - 2, trimRamp[4]);
        paintCrest(hx + 2, hy - 2, trimRamp[4]);
        if (sculpt >= 0.7) {
          paintCrest(hx, hy - 3, trimRamp[4]);
        }
      } else if (helmStyle === 'knight-winged') {
        for (const side of [-1, 1] as const) {
          paintCrest(hx + side * 3, hy + 1, crestRamp[2]);
          paintCrest(hx + side * 3, hy, crestRamp[3]);
          paintCrest(hx + side * 4, hy, crestRamp[2]);
          paintCrest(hx + side * 4, hy - 1, crestRamp[4]);
          if (sculpt >= 0.65) {
            paintCrest(hx + side * 5, hy - 1, crestRamp[3]);
            paintCrest(hx + side * 4, hy - 2, crestRamp[4]);
          }
        }
      } else if (helmStyle === 'knight-spiked') {
        paintCrest(hx - 1, hy - 1, helmRamp[2]);
        paintCrest(hx, hy - 1, helmRamp[4]);
        paintCrest(hx + 1, hy - 1, helmRamp[1]);
        paintCrest(hx, hy - 2, trimRamp[4]);
        if (sculpt >= 0.65) {
          paintCrest(hx, hy - 3, trimRamp[3]);
        }
      }
    }

    // ------------------------------------------------------------------
    // PASS 3: Clean Tapered Knight Cloak (Strictly tucked beside hips/legs below arms)
    // ------------------------------------------------------------------
    if (config.capeEnabled && isUpright && sashCnt > 0 && !isSlash) {
      const capeTopY = Math.max(sp.y, Math.round(waistY - 1));
      const capeBotY = Math.min(sp.y + sp.h - 2, Math.round(waistY + (sp.y + sp.h - waistY) * 0.72));
      const cx = Math.round(waistX);

      for (let y = capeTopY; y <= capeBotY; y++) {
        let rowMin = width;
        let rowMax = -1;
        for (let x = sp.x; x < sp.x + sp.w; x++) {
          const idHere = spriteIds[y * width + x];
          if (idHere === sp.id) {
            const cHere = channels[y * width + x];
            // Only measure leg/sash body core, ignoring extended skin forearms
            if (cHere === 2 || cHere === 3 || cHere === 5) {
              if (x < rowMin) rowMin = x;
              if (x > rowMax) rowMax = x;
            }
          }
        }
        if (rowMax - rowMin > 10 || rowMax < rowMin) continue;

        const prog = (y - capeTopY) / Math.max(1, capeBotY - capeTopY);

        for (const side of [-1, 1] as const) {
          const edgeX = side === -1 ? rowMin - 1 : rowMax + 1;
          if (Math.abs(edgeX - cx) > 6) continue;
          if (canExtendAt(edgeX, y, sp.id) && spriteIds[y * width + edgeX] === -1) {
            const capeColor =
              y === capeBotY
                ? sashRamp[0]
                : side === -1
                  ? sampleRamp(sashRamp, 0.38 - prog * 0.14)
                  : sampleRamp(sashRamp, 0.22 - prog * 0.1);
            setPx(edgeX, y, capeColor, sp.id);
          }
        }
      }
    }
  }

  return new ImageData(out, width, height);
}
