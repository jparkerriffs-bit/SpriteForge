/**
 * High-Density 2x Modern Pixel-Art Engine (Optimized Zero-Closure Fast Path)
 *
 * Transforms crisp 1x pixel-art sprite sheets into true high-density 2x pixel art
 * drawn cleanly on the target 2x pixel grid with zero bilinear blur:
 *  1. Pixel-Art-Aware EPX / Scale2x silhouette beveling (smooths diagonals, preserves 1px details)
 *  2. Sub-Pixel 3D Directional Lighting & Top-Down Specular Highlights (warm key light + cool crevices)
 *  3. High-Contrast Color Blocking (1px material-boundary crevice contrast & crisp saturation pop)
 *  4. Clean 1-Pixel Dark Outer Silhouette separating every character from recessed stone / dark UI
 */

export interface HdPixelOptions {
  /** Apply clean 1-pixel dark outer silhouette around opaque characters (default true) */
  darkOutline: boolean;
  /** Strength of sub-pixel directional shading & top specular highlights (0..1, default 0.9) */
  lightingStrength: number;
  /** Strength of high-contrast material crevice blocking (0..1, default 0.85) */
  contrastBlocking: number;
}

export const DEFAULT_HD_OPTIONS: HdPixelOptions = {
  darkOutline: true,
  lightingStrength: 0.9,
  contrastBlocking: 0.85,
};

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function classifyVisualMaterial(r: number, g: number, b: number, a: number): number {
  if (a < 16) return 0;
  const max = r > g ? (r > b ? r : b) : g > b ? g : b;
  const min = r < g ? (r < b ? r : b) : g < b ? g : b;
  const sat = max === 0 ? 0 : (max - min) / max;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  if (lum < 0.14) return 1; // deep dark outline / crevice
  if (
    (r > 195 && g > 140 && b < 85) ||
    (r > 165 && b > 165 && g < r - 25) ||
    (b > 210 && g > 175 && r < 150)
  ) {
    return 6; // luminous magic / flame FX
  }
  if (sat < 0.18) return 2; // neutral steel / ivory feathers / stone
  if (b > r + 14 && b >= g) return 3; // cool blues / cerulean / cyan
  if (g > r + 10 && g >= b) return 4; // emerald / jade / sage
  if (r > b + 20) return 5; // warm skin / gold / crimson / wood
  return 2;
}

function similar1x(d: Uint8ClampedArray, i1: number, i2: number, threshSq: number): boolean {
  const o1 = i1 * 4;
  const o2 = i2 * 4;
  const a1 = d[o1 + 3];
  const a2 = d[o2 + 3];
  if (a1 < 16 && a2 < 16) return true;
  if (a1 < 16 || a2 < 16) return false;
  const dr = d[o1] - d[o2];
  const dg = d[o1 + 1] - d[o2 + 1];
  const db = d[o1 + 2] - d[o2 + 2];
  return dr * dr + dg * dg + db * db <= threshSq;
}

/**
 * Generates a true High-Density 2x pixel-art ImageData from a 1x sprite sheet ImageData.
 */
export function renderHighDensity2xSheet(
  src1x: ImageData,
  spriteIds1x?: Int16Array,
  options: HdPixelOptions = DEFAULT_HD_OPTIONS
): ImageData {
  const w1 = src1x.width;
  const h1 = src1x.height;
  const d1 = src1x.data;
  const total1 = w1 * h1;

  const w2 = w1 * 2;
  const h2 = h1 * 2;
  const total2 = w2 * h2;

  const base2 = new Uint8ClampedArray(total2 * 4);
  const mat2 = new Uint8Array(total2);
  const lum2 = new Float32Array(total2);

  // Precompute 1x material table
  const mat1 = new Uint8Array(total1);
  for (let i = 0; i < total1; i++) {
    const o = i * 4;
    if (d1[o + 3] >= 16) {
      mat1[i] = classifyVisualMaterial(d1[o], d1[o + 1], d1[o + 2], d1[o + 3]);
    }
  }

  // ---------------------------------------------------------------------------
  // PASS 1: Fast Pixel-Art-Aware EPX / Scale2x Edge Beveling (Zero Bilinear Blur)
  // ---------------------------------------------------------------------------
  for (let y = 0; y < h1; y++) {
    const y2 = y * 2;
    const row1 = y * w1;
    const row2Top = y2 * w2;
    const row2Bot = (y2 + 1) * w2;
    const hasU = y > 0;
    const hasD = y < h1 - 1;

    for (let x = 0; x < w1; x++) {
      const idx = row1 + x;
      const o = idx * 4;
      const a = d1[o + 3];

      const hasL = x > 0;
      const hasR = x < w1 - 1;

      const upIdx = hasU ? idx - w1 : -1;
      const dnIdx = hasD ? idx + w1 : -1;
      const ltIdx = hasL ? idx - 1 : -1;
      const rtIdx = hasR ? idx + 1 : -1;

      const uOp = upIdx >= 0 && d1[upIdx * 4 + 3] >= 16;
      const dOp = dnIdx >= 0 && d1[dnIdx * 4 + 3] >= 16;
      const lOp = ltIdx >= 0 && d1[ltIdx * 4 + 3] >= 16;
      const rOp = rtIdx >= 0 && d1[rtIdx * 4 + 3] >= 16;

      // Fast skip empty transparent pixels with zero opaque cardinal neighbors
      if (a < 16) {
        if (!uOp && !dOp && !lOp && !rOp) continue;

        const ownU = uOp ? (spriteIds1x ? spriteIds1x[upIdx] : 1) : -1;
        const ownD = dOp ? (spriteIds1x ? spriteIds1x[dnIdx] : 1) : -1;
        const ownL = lOp ? (spriteIds1x ? spriteIds1x[ltIdx] : 1) : -1;
        const ownR = rOp ? (spriteIds1x ? spriteIds1x[rtIdx] : 1) : -1;

        const x2 = x * 2;
        if (uOp && lOp && !dOp && !rOp && ownU === ownL && similar1x(d1, upIdx, ltIdx, 4200)) {
          const di = row2Top + x2;
          const do2 = di * 4;
          const so = upIdx * 4;
          base2[do2] = d1[so];
          base2[do2 + 1] = d1[so + 1];
          base2[do2 + 2] = d1[so + 2];
          base2[do2 + 3] = d1[so + 3];
          mat2[di] = mat1[upIdx];
        }
        if (uOp && rOp && !dOp && !lOp && ownU === ownR && similar1x(d1, upIdx, rtIdx, 4200)) {
          const di = row2Top + x2 + 1;
          const do2 = di * 4;
          const so = upIdx * 4;
          base2[do2] = d1[so];
          base2[do2 + 1] = d1[so + 1];
          base2[do2 + 2] = d1[so + 2];
          base2[do2 + 3] = d1[so + 3];
          mat2[di] = mat1[upIdx];
        }
        if (dOp && lOp && !uOp && !rOp && ownD === ownL && similar1x(d1, dnIdx, ltIdx, 4200)) {
          const di = row2Bot + x2;
          const do2 = di * 4;
          const so = dnIdx * 4;
          base2[do2] = d1[so];
          base2[do2 + 1] = d1[so + 1];
          base2[do2 + 2] = d1[so + 2];
          base2[do2 + 3] = d1[so + 3];
          mat2[di] = mat1[dnIdx];
        }
        if (dOp && rOp && !uOp && !lOp && ownD === ownR && similar1x(d1, dnIdx, rtIdx, 4200)) {
          const di = row2Bot + x2 + 1;
          const do2 = di * 4;
          const so = dnIdx * 4;
          base2[do2] = d1[so];
          base2[do2 + 1] = d1[so + 1];
          base2[do2 + 2] = d1[so + 2];
          base2[do2 + 3] = d1[so + 3];
          mat2[di] = mat1[dnIdx];
        }
        continue;
      }

      // Opaque center pixel: write 2x2 quad first
      const x2 = x * 2;
      const idxTL = row2Top + x2;
      const idxTR = idxTL + 1;
      const idxBL = row2Bot + x2;
      const idxBR = idxBL + 1;

      const r0 = d1[o];
      const g0 = d1[o + 1];
      const b0 = d1[o + 2];
      const m0 = mat1[idx];

      let o2 = idxTL * 4;
      base2[o2] = r0; base2[o2 + 1] = g0; base2[o2 + 2] = b0; base2[o2 + 3] = a;
      base2[o2 + 4] = r0; base2[o2 + 5] = g0; base2[o2 + 6] = b0; base2[o2 + 7] = a;
      o2 = idxBL * 4;
      base2[o2] = r0; base2[o2 + 1] = g0; base2[o2 + 2] = b0; base2[o2 + 3] = a;
      base2[o2 + 4] = r0; base2[o2 + 5] = g0; base2[o2 + 6] = b0; base2[o2 + 7] = a;
      mat2[idxTL] = m0; mat2[idxTR] = m0; mat2[idxBL] = m0; mat2[idxBR] = m0;

      const ownP = spriteIds1x ? spriteIds1x[idx] : 1;
      const uSame = uOp && (spriteIds1x ? spriteIds1x[upIdx] === ownP : true);
      const dSame = dOp && (spriteIds1x ? spriteIds1x[dnIdx] === ownP : true);
      const lSame = lOp && (spriteIds1x ? spriteIds1x[ltIdx] === ownP : true);
      const rSame = rOp && (spriteIds1x ? spriteIds1x[rtIdx] === ownP : true);

      const udDiff = !(uSame && dSame && similar1x(d1, upIdx, dnIdx, 1400));
      const lrDiff = !(lSame && rSame && similar1x(d1, ltIdx, rtIdx, 1400));

      if (udDiff && lrDiff) {
        if (uSame && lSame && similar1x(d1, upIdx, ltIdx, 2600) && !similar1x(d1, idx, upIdx, 900)) {
          const so = upIdx * 4;
          const d2 = idxTL * 4;
          base2[d2] = d1[so]; base2[d2 + 1] = d1[so + 1]; base2[d2 + 2] = d1[so + 2]; base2[d2 + 3] = d1[so + 3];
          mat2[idxTL] = mat1[upIdx];
        }
        if (uSame && rSame && similar1x(d1, upIdx, rtIdx, 2600) && !similar1x(d1, idx, upIdx, 900)) {
          const so = upIdx * 4;
          const d2 = idxTR * 4;
          base2[d2] = d1[so]; base2[d2 + 1] = d1[so + 1]; base2[d2 + 2] = d1[so + 2]; base2[d2 + 3] = d1[so + 3];
          mat2[idxTR] = mat1[upIdx];
        }
        if (dSame && lSame && similar1x(d1, dnIdx, ltIdx, 2600) && !similar1x(d1, idx, dnIdx, 900)) {
          const so = dnIdx * 4;
          const d2 = idxBL * 4;
          base2[d2] = d1[so]; base2[d2 + 1] = d1[so + 1]; base2[d2 + 2] = d1[so + 2]; base2[d2 + 3] = d1[so + 3];
          mat2[idxBL] = mat1[dnIdx];
        }
        if (dSame && rSame && similar1x(d1, dnIdx, rtIdx, 2600) && !similar1x(d1, idx, dnIdx, 900)) {
          const so = dnIdx * 4;
          const d2 = idxBR * 4;
          base2[d2] = d1[so]; base2[d2 + 1] = d1[so + 1]; base2[d2 + 2] = d1[so + 2]; base2[d2 + 3] = d1[so + 3];
          mat2[idxBR] = mat1[dnIdx];
        }

        const opaqueCardCount = (uSame ? 1 : 0) + (dSame ? 1 : 0) + (lSame ? 1 : 0) + (rSame ? 1 : 0);
        if (opaqueCardCount === 2) {
          if (!uSame && !lSame && dSame && rSame && hasD && hasR && d1[(idx + w1 + 1) * 4 + 3] >= 16) {
            base2[idxTL * 4 + 3] = 0;
            mat2[idxTL] = 0;
          } else if (!uSame && !rSame && dSame && lSame && hasD && hasL && d1[(idx + w1 - 1) * 4 + 3] >= 16) {
            base2[idxTR * 4 + 3] = 0;
            mat2[idxTR] = 0;
          } else if (!dSame && !lSame && uSame && rSame && hasD && hasR && d1[(idx + w1 + 1) * 4 + 3] >= 16) {
            base2[idxBL * 4 + 3] = 0;
            mat2[idxBL] = 0;
          } else if (!dSame && !rSame && uSame && lSame && hasD && hasL && d1[(idx + w1 - 1) * 4 + 3] >= 16) {
            base2[idxBR * 4 + 3] = 0;
            mat2[idxBR] = 0;
          }
        }
      }
    }
  }

  // Precompute luminance table for Pass 2
  for (let i = 0; i < total2; i++) {
    const o = i * 4;
    if (base2[o + 3] >= 16) {
      lum2[i] = (0.299 * base2[o] + 0.587 * base2[o + 1] + 0.114 * base2[o + 2]) / 255;
    }
  }

  // ---------------------------------------------------------------------------
  // PASS 2: Sub-Pixel 3D Directional Shading, Specular Highlights & Color Blocking
  // ---------------------------------------------------------------------------
  const out2 = new Uint8ClampedArray(base2);
  const lightAmt = Math.max(0, Math.min(1, options.lightingStrength));
  const blockAmt = Math.max(0, Math.min(1, options.contrastBlocking));
  const satBoost = 1 + 0.16 * blockAmt;

  for (let y = 0; y < h2; y++) {
    const row = y * w2;
    const subY = y & 1;
    const hasU = y > 0;
    const hasD = y < h2 - 1;

    for (let x = 0; x < w2; x++) {
      const idx = row + x;
      const o = idx * 4;
      const a = base2[o + 3];
      if (a < 16) continue;

      const mat = mat2[idx];
      const lum = lum2[idx];
      if (lum < 0.08 && mat === 1) continue;

      const hasL = x > 0;
      const hasR = x < w2 - 1;

      const uIdx = hasU ? idx - w2 : -1;
      const dIdx = hasD ? idx + w2 : -1;
      const lIdx = hasL ? idx - 1 : -1;
      const rIdx = hasR ? idx + 1 : -1;

      const opU = uIdx >= 0 && base2[uIdx * 4 + 3] >= 16;
      const opD = dIdx >= 0 && base2[dIdx * 4 + 3] >= 16;
      const opL = lIdx >= 0 && base2[lIdx * 4 + 3] >= 16;
      const opR = rIdx >= 0 && base2[rIdx * 4 + 3] >= 16;

      const matU = opU ? mat2[uIdx] : 0;
      const matD = opD ? mat2[dIdx] : 0;
      const matL = opL ? mat2[lIdx] : 0;
      const matR = opR ? mat2[rIdx] : 0;

      const subX = x & 1;
      let deltaL = 0;
      let warmShift = 0;

      // Top-down 3D Rim Specular Highlight (crisp top-light sheen on headdress, shoulders, crown & staff)
      if (!opU && opD && mat !== 6) {
        deltaL += (lum > 0.45 ? 0.18 : 0.14) * lightAmt;
        warmShift += 1.05 * lightAmt;
      } else if (!opL && opR && mat !== 6) {
        deltaL += 0.075 * lightAmt;
        warmShift += 0.45 * lightAmt;
      }

      // Underside Ambient-Occlusion Shadow
      if (!opD && opU && mat !== 6) {
        deltaL -= 0.14 * lightAmt;
        warmShift -= 0.9 * lightAmt;
      } else if (!opR && opL && mat !== 6) {
        deltaL -= 0.075 * lightAmt;
        warmShift -= 0.45 * lightAmt;
      }

      // Sub-Pixel Smooth Painted Gradient inside 2x2 cell (no blur!)
      if (subY === 0 && opU && matU === mat) {
        const diffU = lum2[uIdx] - lum;
        if (Math.abs(diffU) > 0.045 && Math.abs(diffU) < 0.44) {
          deltaL += diffU * 0.3 * lightAmt;
        }
      } else if (subY === 1 && opD && matD === mat) {
        const diffD = lum2[dIdx] - lum;
        if (Math.abs(diffD) > 0.045 && Math.abs(diffD) < 0.44) {
          deltaL += diffD * 0.3 * lightAmt;
        }
      }

      if (subX === 0 && opL && matL === mat) {
        const diffL = lum2[lIdx] - lum;
        if (Math.abs(diffL) > 0.045 && Math.abs(diffL) < 0.44) {
          deltaL += diffL * 0.24 * lightAmt;
        }
      } else if (subX === 1 && opR && matR === mat) {
        const diffR = lum2[rIdx] - lum;
        if (Math.abs(diffR) > 0.045 && Math.abs(diffR) < 0.44) {
          deltaL += diffR * 0.24 * lightAmt;
        }
      }

      if (opU && opD && opL && opR && mat !== 6) {
        if (subX === 0 && subY === 0) deltaL += 0.026 * lightAmt;
        else if (subX === 1 && subY === 1) deltaL -= 0.028 * lightAmt;
      }

      // High-Contrast Color Blocking across distinct material seams
      if (blockAmt > 0 && mat !== 1 && mat !== 6) {
        const diffMatAbove = opU && matU !== mat && matU !== 0 && matU !== 6;
        const diffMatBelow = opD && matD !== mat && matD !== 0 && matD !== 6;
        const diffMatLeft = opL && matL !== mat && matL !== 0 && matL !== 6;
        const diffMatRight = opR && matR !== mat && matR !== 0 && matR !== 6;

        if (diffMatAbove && subY === 0) {
          deltaL -= 0.12 * blockAmt;
          warmShift -= 0.55 * blockAmt;
        }
        if (diffMatBelow && subY === 1 && !diffMatAbove) {
          deltaL -= 0.065 * blockAmt;
        }
        if ((diffMatLeft && subX === 0) || (diffMatRight && subX === 1)) {
          deltaL -= 0.05 * blockAmt;
        }
      }

      if (mat === 6) {
        deltaL += (subX === 0 && subY === 0 ? 0.07 : 0.02) * lightAmt;
      }

      const scale = 1 + deltaL * 1.48;
      const rAdd = warmShift > 0 ? warmShift * 15 : warmShift * 6;
      const gAdd = warmShift > 0 ? warmShift * 11 : warmShift * 4;
      const bAdd = warmShift > 0 ? warmShift * 3 : -warmShift * 7;

      let r = clampByte(base2[o] * scale + rAdd);
      let g = clampByte(base2[o + 1] * scale + gAdd);
      let b = clampByte(base2[o + 2] * scale + bAdd);

      if (blockAmt > 0 && mat !== 1) {
        const avg = (r + g + b) / 3;
        r = clampByte(avg + (r - avg) * satBoost);
        g = clampByte(avg + (g - avg) * satBoost);
        b = clampByte(avg + (b - avg) * satBoost);
      }

      out2[o] = r;
      out2[o + 1] = g;
      out2[o + 2] = b;
      out2[o + 3] = a;
    }
  }

  // ---------------------------------------------------------------------------
  // PASS 3: Clean 1-Pixel Dark Outer Silhouette (Separates Sprite From Stone/UI)
  // ---------------------------------------------------------------------------
  if (options.darkOutline) {
    for (let y = 0; y < h2; y++) {
      const row = y * w2;
      const hasU = y > 0;
      const hasD = y < h2 - 1;
      for (let x = 0; x < w2; x++) {
        const idx = row + x;
        if (base2[idx * 4 + 3] >= 16) continue;

        let bodyNeighbor = false;
        let fxR = 0;
        let fxG = 0;
        let fxB = 0;
        let fxCount = 0;

        if (hasU) {
          const n = idx - w2;
          const no = n * 4;
          if (base2[no + 3] >= 16) {
            if (mat2[n] === 6) { fxR += base2[no]; fxG += base2[no + 1]; fxB += base2[no + 2]; fxCount++; }
            else bodyNeighbor = true;
          }
        }
        if (hasD) {
          const n = idx + w2;
          const no = n * 4;
          if (base2[no + 3] >= 16) {
            if (mat2[n] === 6) { fxR += base2[no]; fxG += base2[no + 1]; fxB += base2[no + 2]; fxCount++; }
            else bodyNeighbor = true;
          }
        }
        if (x > 0) {
          const n = idx - 1;
          const no = n * 4;
          if (base2[no + 3] >= 16) {
            if (mat2[n] === 6) { fxR += base2[no]; fxG += base2[no + 1]; fxB += base2[no + 2]; fxCount++; }
            else bodyNeighbor = true;
          }
        }
        if (x < w2 - 1) {
          const n = idx + 1;
          const no = n * 4;
          if (base2[no + 3] >= 16) {
            if (mat2[n] === 6) { fxR += base2[no]; fxG += base2[no + 1]; fxB += base2[no + 2]; fxCount++; }
            else bodyNeighbor = true;
          }
        }

        const o = idx * 4;
        if (bodyNeighbor) {
          out2[o] = 11;
          out2[o + 1] = 13;
          out2[o + 2] = 18;
          out2[o + 3] = 255;
        } else if (fxCount > 0) {
          out2[o] = clampByte((fxR / fxCount) * 0.24);
          out2[o + 1] = clampByte((fxG / fxCount) * 0.24);
          out2[o + 2] = clampByte((fxB / fxCount) * 0.24);
          out2[o + 3] = 230;
        }
      }
    }
  }

  return new ImageData(out2, w2, h2);
}
